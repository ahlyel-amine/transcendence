import os

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "filters": {
        "require_debug_false": {
            "()": "django.utils.log.RequireDebugFalse",
        },
        "require_debug_true": {
            "()": "django.utils.log.RequireDebugTrue",
        },
    },
    "formatters": {
        "json": {
            "()": "pythonjsonlogger.jsonlogger.JsonFormatter",
            "format": "%(asctime)s %(args)s %(funcName)s %(levelname)s  \
            %(message)s %(processName)s %(threadName)s",
        },
        "logstash": {
            "()": "logstash.formatter.LogstashFormatterVersion1",
            "format": '{"extra": {"@timestamp": "%(asctime)s", \
                "module": "%(module)s", "function": "%(funcName)s", \
                    "line": "%(lineno)d", "thread": "%(threadName)s", \
                        "process": "%(processName)s", "level": "%(levelname)s", \
                            "message": "%(message)s"}}',
        },
        "django.server": {
            "()": "django.utils.log.ServerFormatter",
            "format": "[{server_time}] {message}",
            "style": "{",
        },
    },
    "handlers": {
        "logstash": {
            "level": "INFO",
            "class": "logstash.TCPLogstashHandler",
            "host": os.environ["LOGSTASH_HOST"],
            "port": os.environ["LOGSTASH_PORT"],
            "version": 1,
            "message_type": "django",
            "fqdn": False,
            "tags": ["django"],
            "formatter": "logstash",
        },
        "console": {
            "level": "INFO",
            "filters": ["require_debug_true"],
            "class": "logging.StreamHandler",
        },
        "django.server": {
            "level": "INFO",
            "class": "logging.StreamHandler",
            "formatter": "django.server",
        },
        "mail_admins": {
            "level": "ERROR",
            "filters": ["require_debug_false"],
            "class": "django.utils.log.AdminEmailHandler",
        },
        "file": {
            "level": "INFO",
            "class": "logging.FileHandler",
            "filename": "./backend.log",
            "mode": "a",
            "formatter": "json",
        },
    },
    "loggers": {
        "django": {
            "handlers": ["console", "mail_admins"],
            "level": "INFO",
        },
        "django.request": {
            "handlers": ["logstash"],
            "level": "INFO",
        },
        "django.channels": {
            "handlers": ["logstash"],
            "level": "INFO",
        },
        "django.server": {
            "handlers": ["django.server"],
            "level": "INFO",
            "propagate": False,
        },
    },
}
