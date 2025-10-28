import { z } from "zod";
export const addField = (type) => {
    const newField = {
      id: Date.now(),
      type,
      label: `${type.toUpperCase()} FIELD`,
      placeholder: "",
      required: false,
      options:
        type === "checkbox" || type === "select"
          ? ["option 1", "option 2"]
          : [],
      conditional: {
        action: "show", // can be "show" or "hide"
        showWhen: {
          fieldId: "", // the field this depends on
          value: "", // the value that triggers it
        },
      },
      validation: { type: "", value: "" },
    };
    try {
      fieldSchema.parse(newField);
      setFields((prev) => [...prev, newField]);
      setSelectedFieldId(newField.id);
      setFormData((prev) => ({
        ...prev,
        [newField.id]: type === "checkbox" ? [] : "",
      }));
    } catch (err) {
      alert(" Invalid field: " + err.errors[0].message);
    }
  };
export const fieldSchema = z.object({
  id: z.number(),
  type: z.enum(["text", "email", "number", "select", "checkbox", "signature"]),
  label: z.string().min(1, "Label is required"),
  placeholder: z.string().optional(),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
});