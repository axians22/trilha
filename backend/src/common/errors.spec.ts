import { BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AllExceptionsFilter, AppException, ErrorCode } from './errors.js';

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  it('keeps the code of an AppException', () => {
    expect(filter.toBody(AppException.forbidden(ErrorCode.EMAIL_NOT_ALLOWED, 'no'))).toEqual({ statusCode: 403, code: 'EMAIL_NOT_ALLOWED', message: 'no' });
  });

  it('maps plain 4xx to a code and keeps a deliberate 503 (health check with the database down)', () => {
    expect(filter.toBody(new NotFoundException()).code).toBe('NOT_FOUND');
    expect(filter.toBody(new BadRequestException()).message).toBe('Malformed request body');
    expect(filter.toBody(new ServiceUnavailableException())).toEqual({ statusCode: 503, code: 'INTERNAL', message: 'Service unavailable' });
  });

  it('never returns the message of an unknown error', () => {
    const body = filter.toBody(Object.assign(new Error('secret aluna@example.com'), { name: 'DriverAdapterError' }));
    expect(body).toEqual({ statusCode: 500, code: 'INTERNAL', message: 'Internal server error' });
  });
});
