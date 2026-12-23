import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';

import { ButtonControl } from './controls/button.control';
import { CheckboxControl } from './controls/checkbox.control';
import { DateControl } from './controls/date.control';
import { SearchSelectControl } from './controls/search-select.control';
import { SelectControl } from './controls/select.control';
import { TextControl } from './controls/text.control';
import { TextareaControl } from './controls/textarea.control';
import { ToggleControl } from './controls/toggle.control';
import type { IControlState } from './ui.types';

/** Chooses the component for the `controlType` of a control. */
@Component({
  selector: 'app-ui-control',
  imports: [
    ButtonControl,
    CheckboxControl,
    DateControl,
    SearchSelectControl,
    SelectControl,
    TextControl,
    TextareaControl,
    ToggleControl,
  ],
  templateUrl: './ui-control.component.html',
  styleUrl: './ui-control.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiControlComponent {
  readonly state = input.required<IControlState>();
  readonly valueChange = output<string>();
  readonly used = output<UiEventType>();
  readonly choicesSearched = output<string>();
}
