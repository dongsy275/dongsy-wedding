using System.Text.Json;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = "."
});

var app = builder.Build();

var contentTypeProvider = new FileExtensionContentTypeProvider();
contentTypeProvider.Mappings[".mp3"] = "audio/mpeg";
contentTypeProvider.Mappings[".m4a"] = "audio/mp4";

var fileProvider = new PhysicalFileProvider(app.Environment.ContentRootPath);

var defaultFilesOptions = new DefaultFilesOptions
{
    FileProvider = fileProvider
};
defaultFilesOptions.DefaultFileNames.Clear();
defaultFilesOptions.DefaultFileNames.Add("index.html");

app.UseDefaultFiles(defaultFilesOptions);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = fileProvider,
    ContentTypeProvider = contentTypeProvider
});

var dataDir = Path.Combine(app.Environment.ContentRootPath, "data");
var rsvpFilePath = Path.Combine(dataDir, "rsvps.json");
var fileLock = new SemaphoreSlim(1, 1);
var jsonOptions = new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    PropertyNameCaseInsensitive = true,
    WriteIndented = true
};

async Task<List<RsvpEntry>> ReadRsvpsAsync(CancellationToken ct)
{
    if (!File.Exists(rsvpFilePath))
    {
        return [];
    }

    var json = await File.ReadAllTextAsync(rsvpFilePath, ct);
    if (string.IsNullOrWhiteSpace(json))
    {
        return [];
    }

    var entries = JsonSerializer.Deserialize<List<RsvpEntry>>(json, jsonOptions) ?? [];
    for (var i = 0; i < entries.Count; i++)
    {
        if (string.IsNullOrWhiteSpace(entries[i].GuestOf))
        {
            entries[i] = entries[i] with { GuestOf = "groom" };
        }
    }

    return entries;
}

async Task WriteRsvpsAtomicAsync(List<RsvpEntry> entries, CancellationToken ct)
{
    Directory.CreateDirectory(dataDir);
    var tempPath = Path.Combine(dataDir, $"rsvps.{Guid.NewGuid():N}.tmp");
    try
    {
        var json = JsonSerializer.Serialize(entries, jsonOptions);
        await File.WriteAllTextAsync(tempPath, json, ct);
        File.Move(tempPath, rsvpFilePath, overwrite: true);
    }
    catch
    {
        if (File.Exists(tempPath))
        {
            File.Delete(tempPath);
        }
        throw;
    }
}

app.MapGet("/api/rsvps", async (CancellationToken ct) =>
{
    await fileLock.WaitAsync(ct);
    try
    {
        var entries = await ReadRsvpsAsync(ct);
        return Results.Ok(entries);
    }
    finally
    {
        fileLock.Release();
    }
});

app.MapPost("/api/rsvps", async (HttpRequest request, CancellationToken ct) =>
{
    RsvpCreateRequest? payload;
    try
    {
        payload = await JsonSerializer.DeserializeAsync<RsvpCreateRequest>(request.Body, jsonOptions, ct);
    }
    catch (JsonException)
    {
        return Results.BadRequest(new { error = "Invalid JSON payload." });
    }

    if (payload is null)
    {
        return Results.BadRequest(new { error = "Request body is required." });
    }

    var name = payload.Name?.Trim();
    if (string.IsNullOrWhiteSpace(name))
    {
        return Results.BadRequest(new { error = "Name is required." });
    }

    var attending = payload.Attending?.Trim().ToLowerInvariant();
    if (attending is not ("yes" or "no"))
    {
        return Results.BadRequest(new { error = "Attending must be 'yes' or 'no'." });
    }

    var message = payload.Message?.Trim();
    if (string.IsNullOrWhiteSpace(message))
    {
        return Results.BadRequest(new { error = "Message is required." });
    }

    var rawGuestOf = payload.GuestOf?.Trim().ToLowerInvariant();
    var guestOf = string.IsNullOrEmpty(rawGuestOf) ? "groom" : rawGuestOf;
    if (guestOf is not ("groom" or "bride"))
    {
        return Results.BadRequest(new { error = "GuestOf must be 'groom' or 'bride'." });
    }

    var entry = new RsvpEntry(
        Guid.NewGuid(),
        name,
        attending,
        message,
        DateTimeOffset.UtcNow.ToString("O"),
        guestOf);

    await fileLock.WaitAsync(ct);
    try
    {
        var entries = await ReadRsvpsAsync(ct);
        entries.Insert(0, entry);
        await WriteRsvpsAtomicAsync(entries, ct);
    }
    finally
    {
        fileLock.Release();
    }

    return Results.Created($"/api/rsvps/{entry.Id}", entry);
});

app.Run();

internal sealed record RsvpCreateRequest(
    string? Name,
    string? Attending,
    string? Message,
    string? GuestOf = null);

internal sealed record RsvpEntry(
    Guid Id,
    string Name,
    string Attending,
    string Message,
    string CreatedAt,
    string GuestOf = "groom");
