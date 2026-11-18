class AppError(Exception):
    status_code = 500
    default_detail = "Error interno al generar recomendaciones."

    def __init__(self, detail: str | None = None):
        self.detail = detail or self.default_detail
        super().__init__(self.detail)


class ExternalServiceError(AppError):
    status_code = 502
    default_detail = "No se pudo obtener información externa."


class InvalidAIResponseError(AppError):
    status_code = 502
    default_detail = "La IA no ha devuelto una respuesta válida."
