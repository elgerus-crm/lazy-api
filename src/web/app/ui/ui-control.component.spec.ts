import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import { provideIonicAngular } from '@ionic/angular';
import { beforeEach, describe, expect, it } from '@jest/globals';

import type { ControlType } from '@api/model/entity/control-type.type.ts';

import { UiControlComponent } from './ui-control.component';
import type { IControlState } from './ui.types';

type AnyControl = HTMLElement & Record<string, unknown>;

let fixture: ComponentFixture<UiControlComponent>;
let values: string[];
let events: string[];

const STATE: IControlState = {
  id: 'control',
  viewItemId: 'item',
  attributeName: 'field',
  controlType: 'text',
  label: 'Field',
  value: '',
  isNumber: false,
  isRequired: false,
  isDisabled: false,
  choices: [
    { id: 'a', label: 'First' },
    { id: 'b', label: 'Second' },
  ],
  message: '',
};

async function draw(state: Partial<IControlState>): Promise<AnyControl> {
  fixture.componentRef.setInput('state', { ...STATE, ...state });
  await fixture.whenStable();
  const type = state.controlType ?? 'text';
  const tag = type === 'date' || type === 'text' ? 'input' : type === 'dropdown' ? 'select' : type;
  const control = (fixture.nativeElement as HTMLElement).querySelector(`ion-${tag}`);
  if (control === null) throw new Error(`There is no ion-${tag}`);
  return control as unknown as AnyControl;
}

beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideIonicAngular()] });
  fixture = TestBed.createComponent(UiControlComponent);
  values = [];
  events = [];
  fixture.componentInstance.valueChange.subscribe((value) => values.push(value));
  fixture.componentInstance.used.subscribe((event) => events.push(event));
});

describe.each<[ControlType, string, unknown, string, object, string, string[]]>([
  ['text', 'x', 'x', 'ionInput', { value: 'y' }, 'y', ['keyChange']],
  ['textarea', 'x', 'x', 'ionInput', { value: 'y' }, 'y', ['keyChange']],
  [
    'date',
    '2026-01-31',
    '2026-01-31',
    'ionInput',
    { value: '2026-02-01' },
    '2026-02-01',
    ['keyChange'],
  ],
  ['select', 'a', 'a', 'ionChange', { value: 'b' }, 'b', ['change']],
  ['dropdown', 'a', 'a', 'ionChange', { value: 'b' }, 'b', ['change']],
  ['checkbox', 'true', true, 'ionChange', { checked: false }, 'false', ['change']],
  ['toggle', 'true', true, 'ionChange', { checked: false }, 'false', ['change']],
])('%s', (controlType, value, shown, eventName, detail, reported, used) => {
  it('shows and reports its value', async () => {
    const control = await draw({ controlType, value });
    const property = typeof shown === 'boolean' ? 'checked' : 'value';
    expect(control[property]).toBe(shown);
    control.dispatchEvent(new CustomEvent(eventName, { detail }));
    expect(values).toEqual([reported]);
    expect(events).toEqual(used);
  });

  it('reports what the user does', async () => {
    const control = await draw({ controlType });
    for (const name of ['ionFocus', 'ionBlur']) control.dispatchEvent(new CustomEvent(name));
    // Around the control: a click on it would also change its value.
    control.parentElement?.click();
    control.parentElement?.dispatchEvent(new MouseEvent('mouseenter'));
    expect(events).toEqual(['focus', 'blur', 'click', 'mouseOver']);
  });

  it('shows its label and message, and can be disabled', async () => {
    const control = await draw({ controlType, message: 'is wrong', isDisabled: true });
    expect(control.label ?? control.textContent.trim()).toBe('Field');
    expect(control.errorText).toBe('is wrong');
    expect(control.className).toContain('ion-invalid');
    expect(control.disabled).toBe(true);
  });
});

describe('button', () => {
  it('reports a click, unless it is disabled', async () => {
    const button = await draw({ controlType: 'button', message: 'is wrong' });
    expect(button.textContent.trim()).toBe('Field');
    expect((fixture.nativeElement as HTMLElement).querySelector('[role=alert]')?.textContent).toBe(
      'is wrong',
    );
    button.click();
    expect(events).toEqual(['click']);
    (await draw({ controlType: 'button', isDisabled: true })).click();
    expect(events).toEqual(['click']);
  });
});

describe('select', () => {
  it.each([
    [false, ['None', 'First', 'Second']],
    [true, ['First', 'Second']],
  ])('offers an empty choice only if the field is not required', async (isRequired, labels) => {
    const control = await draw({ controlType: 'select', isRequired });
    const options = [...control.querySelectorAll('ion-select-option')];
    expect(options.map((option) => option.textContent.trim())).toEqual(labels);
  });
});

describe('text', () => {
  it('opens the keyboard for numbers', async () => {
    expect((await draw({ isNumber: true })).inputmode).toBe('decimal');
  });
});
