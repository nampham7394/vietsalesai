import { useMemo, useState } from 'react';
import { generateSalesContent } from '../services/openaiService';
import { SalesInput, OutputFormats } from '../types';

const INITIAL_INPUT: SalesInput = {
  productName: '',
  price: '',
  usp: '',
  template: 'Beauty',
};

export function useSalesGenerator() {
  const [input, setInput] = useState<SalesInput>(INITIAL_INPUT);
  const [output, setOutput] = useState<OutputFormats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isFormValid = useMemo(() => {
    return (
      input.productName.trim().length > 0 &&
      input.price.trim().length > 0 &&
      input.usp.trim().length > 0
    );
  }, [input]);

  const updateField = (key: keyof SalesInput, value: string) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const generate = async () => {
    if (!isFormValid) {
      setError('Please fill all fields before generating.');
      return null;
    }

    setLoading(true);
    setError('');

    try {
      const result = await generateSalesContent(input);
      setOutput(result);
      return result;
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message || 'Generation failed. Please try again.');
      } else {
        setError('Generation failed. Please try again.');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    input,
    output,
    loading,
    error,
    isFormValid,
    updateField,
    generate,
  };
}
