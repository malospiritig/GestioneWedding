using System.Net;
using Microsoft.EntityFrameworkCore;

namespace GestWeddApi.Presentation.Middleware;

public sealed class ApiExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ApiExceptionMiddleware> _logger;

    public ApiExceptionMiddleware(RequestDelegate next, ILogger<ApiExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (DbUpdateException ex)
        {
            _logger.LogError(ex, "Errore EF Core durante il salvataggio dei dati.");
            await WriteProblemAsync(context, HttpStatusCode.Conflict, "Errore dati", "Violazione di vincoli, chiavi esterne o indici univoci.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Errore non gestito.");
            await WriteProblemAsync(context, HttpStatusCode.InternalServerError, "Errore interno", "Si è verificato un errore non gestito.");
        }
    }

    private static async Task WriteProblemAsync(HttpContext context, HttpStatusCode statusCode, string title, string detail)
    {
        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/problem+json";

        await context.Response.WriteAsJsonAsync(new
        {
            type = "about:blank",
            title,
            status = (int)statusCode,
            detail,
            traceId = context.TraceIdentifier
        });
    }
}
