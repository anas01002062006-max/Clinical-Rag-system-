import functools
import logging
import time

logger = logging.getLogger(__name__)


def retry(max_retries=3, base_delay=1):

    def decorator(func):

        @functools.wraps(func)
        def wrapper(*args, **kwargs):

            for attempt in range(max_retries):

                try:

                    return func(*args, **kwargs)

                except Exception as e:

                    logger.error(
                        f"Attempt {attempt+1} failed"
                    )

                    if attempt == max_retries - 1:
                        raise

                    delay = base_delay * (2 ** attempt)

                    logger.info(
                        f"Retry after {delay}s"
                    )

                    time.sleep(delay)

        return wrapper

    return decorator