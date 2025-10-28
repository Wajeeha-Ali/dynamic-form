const getValidationRules = (field) => {
    const rules = {};
    if (field.required) rules.required = true;

    if (field.type === "email") {
      rules.pattern = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$";
      rules.message = "Please enter a valid email address";
    } else if (field.type === "number") {
      rules.pattern = "^[0-9]+$";
      rules.message = "Only numeric values are allowed";
    } else if (field.type === "text") {
      rules.maxLength = 100;
      rules.message = "Maximum 100 characters allowed";
    } else if (field.type === "signature") {
      if (field.required) {
        rules.message = "signature is required";
      }
    }
    return rules;
  };
export const exportForm = (fields) => {
    const enrichedFields = fields.map((f) => ({
      ...f,
      validationRules: getValidationRules(f),
    }));

    const json = JSON.stringify(enrichedFields, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "form-schema.json";
    link.click();
  };

