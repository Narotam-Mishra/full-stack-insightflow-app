import { memo, useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSubmitPromptMutation } from '../../api/insightsApi';
import { SUPPORTED_LANGUAGES, UNSUPPORTED_LANGUAGES } from '../../constants';
import {
  setApiError,
  setClarificationResponse,
  setSubmissionPending,
  setSuccessResponse,
} from '../../store/insightsSlice';
import { parseApiError } from '../../utils/parseApiError';
import { validatePromptForm } from './validationSchema';

const INITIAL_FORM = {
  prompt: '',
  targetLanguage: 'en',
};

function PromptFormComponent() {
  const dispatch = useDispatch();
  const [submitPrompt, { isLoading }] = useSubmitPromptMutation();
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    let isMounted = true;

    validatePromptForm(formValues).then((result) => {
      if (isMounted) {
        setFieldErrors(result.errors);
        setIsValid(result.isValid);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [formValues]);

  const handleChange = useCallback((field) => {
    return (event) => {
      const value = event.target.value;
      setFormValues((previous) => ({ ...previous, [field]: value }));
    };
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const validation = await validatePromptForm(formValues);
      if (!validation.isValid) {
        setFieldErrors(validation.errors);
        return;
      }

      const payload = {
        prompt: formValues.prompt.trim(),
        targetLanguage: formValues.targetLanguage,
        page: 1,
      };

      dispatch(setSubmissionPending(payload));

      try {
        const response = await submitPrompt(payload).unwrap();

        if (response.status === 'NEEDS_CLARIFICATION') {
          dispatch(setClarificationResponse(response));
          return;
        }

        dispatch(setSuccessResponse({ response, append: false }));
      } catch (error) {
        dispatch(setApiError(parseApiError(error)));
      }
    },
    [dispatch, formValues, submitPrompt],
  );

  return (
    <form className="prompt-form card" onSubmit={handleSubmit} noValidate>
      <h2>Submit Prompt</h2>

      <label className="field">
        <span>Prompt</span>
        <textarea
          value={formValues.prompt}
          onChange={handleChange('prompt')}
          rows={4}
          placeholder="Describe the business insights you need..."
        />
        {fieldErrors.prompt && <small className="field-error">{fieldErrors.prompt}</small>}
      </label>

      <label className="field">
        <span>Target Language</span>
        <select value={formValues.targetLanguage} onChange={handleChange('targetLanguage')}>
          <optgroup label="Supported">
            {SUPPORTED_LANGUAGES.map((language) => (
              <option key={language.value} value={language.value}>
                {language.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Unsupported (API error demo)">
            {UNSUPPORTED_LANGUAGES.map((language) => (
              <option key={language.value} value={language.value}>
                {language.label}
              </option>
            ))}
          </optgroup>
        </select>
        {fieldErrors.targetLanguage && (
          <small className="field-error">{fieldErrors.targetLanguage}</small>
        )}
      </label>

      <button type="submit" disabled={!isValid || isLoading}>
        {isLoading ? 'Submitting...' : 'Submit Request'}
      </button>
    </form>
  );
}

export const PromptForm = memo(PromptFormComponent);
