import * as yup from 'yup';

export const promptSchema = yup.object({
  prompt: yup
    .string()
    .trim()
    .required('Prompt is required')
    .min(1, 'Prompt cannot be empty'),
  targetLanguage: yup
    .string()
    .oneOf(['en', 'es', 'fr', 'de'], 'Select a supported language')
    .required('Target language is required'),
});

export async function validatePromptForm(values) {
  try {
    await promptSchema.validate(values, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (error) {
    const errors = {};
    error.inner.forEach((item) => {
      if (item.path) {
        errors[item.path] = item.message;
      }
    });
    return { isValid: false, errors };
  }
}
