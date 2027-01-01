
from collections.abc import Callable
from threading import Lock
from typing import Any


class ModelLoadError(Exception):
    pass


class NERModelManager:
    def __init__(self, loader: Callable[..., Any]):
        self._loader = loader
        self._model = None
        self._load_error = None
        self._lock = Lock()

    def get_model(self):
        if self._model is not None:
            return self._model

        with self._lock:
            if self._model is not None:
                return self._model

            if self._load_error is not None:
                raise ModelLoadError(self._load_error)

            try:
                self._model = self._loader(
                    "urchade/gliner_small-v2.1",
                    local_files_only=True,
                    map_location="cpu",
                )
            except Exception as error:
                self._load_error = (
                    "The local NER model could not be loaded. "
                    "Check that all required model files are cached."
                )
                raise ModelLoadError(self._load_error) from error

            return self._model

    @property
    def is_loaded(self) -> bool:
        return self._model is not None
