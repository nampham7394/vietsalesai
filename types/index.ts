export type TemplateType = 'Fashion' | 'Food' | 'Beauty';

export type SalesInput = {
  productName: string;
  price: string;
  usp: string;
  template: TemplateType;
};

export type OutputFormats = {
  shortCaption: string;
  longCaption: string;
  tiktokVideoScript: string;
};

export type GenerateResult = OutputFormats;

export type HistoryItem = {
  id: string;
  createdAt: number; // unix ms
  template: TemplateType;
  input: {
    productName: string;
    price: string;
    usp: string;
  };
  output: OutputFormats;
};
