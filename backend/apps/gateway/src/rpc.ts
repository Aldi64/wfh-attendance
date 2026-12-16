import { HttpException } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, throwError } from 'rxjs';

export function callService<T = any>(
  client: ClientProxy,
  pattern: string,
  data: unknown,
): Promise<T> {
  return firstValueFrom(
    client
      .send<T>(pattern, data)
      .pipe(
        catchError((err) =>
          throwError(
            () =>
              new HttpException(
                err?.message ?? 'Service error',
                err?.statusCode ?? 500,
              ),
          ),
        ),
      ),
  );
}
