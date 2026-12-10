import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;
const TRIP_CODE_PATTERN = /^[A-Z0-9]{6}$/;

/** Exige el ULID completo del contrato. */
export const contractUlidValidator: ValidatorFn = (
  control: AbstractControl<string>,
): ValidationErrors | null =>
  ULID_PATTERN.test(control.value.trim().toUpperCase()) ? null : { contractUlid: true };

/** Exige el código público de acceso de la gira. */
export const groupTripCodeValidator: ValidatorFn = (
  control: AbstractControl<string>,
): ValidationErrors | null =>
  TRIP_CODE_PATTERN.test(control.value.trim().toUpperCase()) ? null : { tripCode: true };
