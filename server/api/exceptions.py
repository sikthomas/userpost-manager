from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """
    Wraps DRF's default exception handling to always return a clean,
    predictable error JSON shape:

        { "errors": { "<field_or_'detail'>": ["message", ...] } }

    Falls back to a generic 500 response for unhandled exceptions.
    """
    response = exception_handler(exc, context)

    if response is None:
        return Response(
            {"errors": {"detail": ["An unexpected server error occurred."]}},
            status=500,
        )

    detail = response.data

    if isinstance(detail, dict) and "errors" in detail:
        # Already in our desired shape (e.g. raised manually in a view).
        return response

    if isinstance(detail, dict):
        errors = {}
        for key, value in detail.items():
            errors[key] = value if isinstance(value, list) else [value]
        response.data = {"errors": errors}
    elif isinstance(detail, list):
        response.data = {"errors": {"detail": detail}}
    else:
        response.data = {"errors": {"detail": [str(detail)]}}

    return response
