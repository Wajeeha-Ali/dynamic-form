import React, { useState, useEffect, useRef } from "react";
import { string, z } from "zod";
import { buildZodSchema } from "./utils/validations"
import { exportForm } from "./utils/export";
import { fieldSchema } from "./utils/fieldschema";
import {FieldList} from "./components/fieldlist";
import { FormPreview } from "./components/formpreview";
import { FormOnly } from "./components/formonly";

const App = () => {
  const [fields, setFields] = useState([]);
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showFormOnly, setShowFormOnly] = useState(false);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const signatureRefs = useRef({}); 

  const selectedField = fields.find((f) => f.id === selectedFieldId) || null;

  useEffect(() => {
    const saved = localStorage.getItem("formFields");

    if (saved) {
      const parsed = JSON.parse(saved);
      setFields(parsed);
      const initialData = {};
      parsed.forEach((f) => {
        if (f.type === "checkbox") {
          initialData[f.id] = [];
        } else {
          initialData[f.id] = "";
        }
      });
      setFormData(initialData);
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("formFields", JSON.stringify(fields));
    }
  }, [fields, isLoaded]);

  const clearAll = () => {
    setFields([]);
    setSelectedFieldId(null);
    localStorage.removeItem("formFields");
  };

  const addField = (type) => {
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

  const updateField = (id, key, value) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [key]: value } : f))
    ); 
  };

  const deleteField = (id) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    setSelectedFieldId((cur) => (cur === id ? null : cur));
  };

  

  // const buildZodSchema = (fields) => {
  //   const shape = {};

  //   fields.forEach((field) => {
  //     let rule;

  //     if (field.type === "checkbox") {
  //       rule = z.array(z.string());
  //       if (field.required) {
  //         rule = rule.min(1, `${field.label} is required`);
  //       }
  //     } else if (field.type === "email") {
  //       rule = z
  //         .string()
  //         .nonempty(`${field.label} is required`)
  //         .email("Enter a valid email");
  //     } else if (field.type === "number") {
  //       rule = z
  //         .string()
  //         .nonempty(`${field.label} is required`)
  //         .regex(/^[0-9]+$/, "Numbers only");
  //     } else {
  //       rule = z.string();
  //       if (field.required) {
  //         rule = rule.min(1, `${field.label} is required`);
  //       }
  //     }

  //     if (!field.required) {
  //       rule = rule.optional();
  //     }

  //     shape[String(field.id)] = rule;
  //   });

  //   return z.object(shape);
  // };

  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (fields.length === 0) {
      alert("please add atleast one feild");
      return;
    }
    const dynamicSchema = buildZodSchema(fields);

    try {
      const validated = dynamicSchema.parse(formData);
      alert("Form submitted successfully!");
      setFormErrors({});
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errors = {};
        err.issues.forEach((issue) => {
          const fieldId = String(issue.path[0]);
          errors[fieldId] = issue.message;
        });
        setFormErrors(errors);
      } else {
        console.error("Non-Zod error caught:", err);
      }
    }
  };

  

  let placeholderInput = null;
  if (
    selectedField &&
    (selectedField.type === "text" ||
      selectedField.type === "email" ||
      selectedField.type === "number")
  ) {
    placeholderInput = (
      <div>
        <label className="block text-sm text-gray-600 mb-1">Placeholder</label>
        <input
          type="text"
          value={selectedField.placeholder}
          onChange={(e) =>
            updateField(selectedField.id, "placeholder", e.target.value)
          }
          className="border p-2 rounded w-full"
        />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
        <h1 className="text-3xl font-bold mb-6">Hehe Dynamic Form Builder</h1>
        {!showFormOnly && (
          <button
            onClick={() => setShowFormOnly(true)}
            className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg mb-4"
          >
            Preview Form
          </button>
        )}
        {showFormOnly && (
          <button
            onClick={() => setShowFormOnly(false)}
            className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg mb-4"
          >
            Show Builder
          </button>
        )}
        {!showFormOnly ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-6xl">
            <FieldList
            addField={addField}
            clearAll={clearAll}
            exportForm={exportForm}
            fields={fields}
          />
           <FormPreview
            fields={fields}
            setSelectedFieldId={setSelectedFieldId}
            deleteField={deleteField}
            signatureRefs={signatureRefs}
            setFormData={setFormData}
            />
            <div className="bg-white rounded-xl shadow-md p-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-700">
                Field Settings
              </h3>
              {selectedField ? (
                <div className="space-y-4">
                  <h2 className="font-semibold text-lg mb-2">Field Settings</h2>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      value={selectedField.label}
                      onChange={(e) =>
                        updateField(selectedField.id, "label", e.target.value)
                      }
                      className="border p-2 rounded w-full"
                    />
                  </div>

                  <div>{placeholderInput}</div>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedField.required}
                      onChange={(e) =>
                        updateField(
                          selectedField.id,
                          "required",
                          e.target.checked
                        )
                      }
                    />
                    Required
                  </label>

                  {/* <div className="mt-4 border-t pt-4">
                    <h4 className="font-semibold text-gray-700 mb-2">
                      Conditional Logic
                    </h4>
                    <label className="block text-sm text-gray-600 mb-1">
                      Show this field when:
                    </label>
                    <select
                      className="border rounded p-2 w-full mb-2"
                      value={selectedField.conditional?.showWhen?.fieldId || ""}
                      onChange={(e) => {
                        const fieldId = e.target.value
                          ? Number(e.target.value)
                          : null;
                        updateField(selectedField.id, "conditional", {
                          showWhen: { fieldId, value: "" },
                        });
                      }}
                    >
                      <option value="">-- Select Field --</option>

                      {fields
                        .filter((f) => {
                          if (f.id === selectedField.id) return false;
                          if (
                            f.conditional?.showWhen?.fieldId ===
                            selectedField.id
                          )
                            return false;
                          return true;
                        })
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                    </select>
                    {selectedField.conditional?.showWhen?.fieldId && (
                      <input
                        type="text"
                        className="border rounded p-2 w-full"
                        placeholder="Enter value to trigger visibility"
                        value={selectedField.conditional?.showWhen?.value || ""}
                        onChange={(e) => {
                          const newVal = e.target.value;
                          updateField(selectedField.id, "conditional", {
                            showWhen: {
                              ...selectedField.conditional.showWhen,
                              value: newVal,
                            },
                          });
                        }}
                      />
                    )}
                  </div> */}

                  <div className="mt-4 border-t pt-4">
                    <h4 className="font-semibold text-gray-700 mb-2">
                      Conditional Logic
                    </h4>

                    {/* Action Type — Show or Hide */}
                    <label className="block text-sm text-gray-600 mb-1">
                      Action
                    </label>
                    <select
                      className="border rounded p-2 w-full mb-2"
                      value={selectedField.conditional?.action || "show"}
                      onChange={(e) => {
                        updateField(selectedField.id, "conditional", {
                          ...selectedField.conditional,
                          action: e.target.value, // "show" or "hide"
                        });
                      }}
                    >
                      <option value="show">Show this field when</option>
                      <option value="hide">Hide this field when</option>
                    </select>

                    {/* Select controlling field */}
                    <label className="block text-sm text-gray-600 mb-1">
                      {selectedField.conditional?.action === "hide"
                        ? "Hide when this field:"
                        : "Show when this field:"}
                    </label>
                    <select
                      className="border rounded p-2 w-full mb-2"
                      value={selectedField.conditional?.showWhen?.fieldId || ""}
                      onChange={(e) => {
                        const fieldId = e.target.value
                          ? Number(e.target.value)
                          : null;
                        updateField(selectedField.id, "conditional", {
                          ...selectedField.conditional,
                          showWhen: { fieldId, value: "" },
                        });
                      }}
                    >
                      <option value="">-- Select Field --</option>

                      {fields
                        .filter((f) => {
                          if (f.id === selectedField.id) return false;
                          if (
                            f.conditional?.showWhen?.fieldId ===
                            selectedField.id
                          )
                            return false;
                          return true;
                        })
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                    </select>

                    {/* Value input */}
                    {selectedField.conditional?.showWhen?.fieldId && (
                      <input
                        type="text"
                        className="border rounded p-2 w-full"
                        placeholder="Enter value to trigger visibility"
                        value={selectedField.conditional?.showWhen?.value || ""}
                        onChange={(e) => {
                          const newVal = e.target.value;
                          updateField(selectedField.id, "conditional", {
                            ...selectedField.conditional,
                            showWhen: {
                              ...selectedField.conditional.showWhen,
                              value: newVal,
                            },
                          });
                        }}
                      />
                    )}
                  </div>
 
                  {/* Validation Settings */}
                  <div className="mt-4 border-t pt-4">
                    <h4 className="font-semibold text-gray-700 mb-2">
                      Validation
                    </h4>

                    {/* For non-checkbox fields */}
                    {/* {selectedField.type !== "checkbox" && (
                      <>
                        <label className="block text-sm text-gray-600 mb-1">
                          Rule Type
                        </label>

                        <select
                          className="border rounded p-2 w-full mb-2"
                          value={selectedField.validation?.type || ""}
                          onChange={(e) =>
                            updateField(selectedField.id, "validation", {
                              ...selectedField.validation,
                              type: e.target.value,
                            })
                          }
                        >
                          <option value="">-- Select Validation --</option>
                          <option value="min">Min</option>
                          <option value="max">Max</option>
                          <option value="greater than">Greater Than</option>
                          <option value="less than">Less Than</option>
                          <option value="equals to">Equals To</option>
                          <option value="includes">Includes</option>
                          <option value="match">Matches (Regex)</option>
                        </select>

                        {selectedField.validation?.type && (
                          <>
                            <label className="block text-sm text-gray-600 mb-1">
                              Value
                            </label>
                            <input
                              type="text"
                              className="border rounded p-2 w-full"
                              placeholder="Enter rule value"
                              value={selectedField.validation?.value || ""}
                              onChange={(e) =>
                                updateField(selectedField.id, "validation", {
                                  ...selectedField.validation,
                                  value: e.target.value,
                                })
                              }
                            />
                          </>
                        )}
                      </>
                    )} */}
                    {/* {selectedField.type !== "checkbox" && (
                      <>
                        <label className="block text-sm text-gray-600 mb-1">
                          Validation Mode
                        </label>
                        <select
                          className="border rounded p-2 w-full mb-3"
                          value={selectedField.validation?.logic || "single"}
                          onChange={(e) => {
                            const logic = e.target.value;
                            if (logic === "single") {
                              updateField(selectedField.id, "validation", {
                                type: "",
                                value: "",
                                logic: undefined,
                              });
                            } else {
                              updateField(selectedField.id, "validation", {
                                logic,
                                rules: [
                                  { type: "", value: "" },
                                  { type: "", value: "" },
                                ],
                              });
                            }
                          }}
                        >
                          <option value="single">Single Rule</option>
                          <option value="AND">
                            AND (Both conditions true)
                          </option>
                          <option value="OR">OR (Any condition true)</option>
                        </select>

                        {!selectedField.validation?.logic && (
                          <>
                            <label className="block text-sm text-gray-600 mb-1">
                              Rule Type
                            </label>
                            <select
                              className="border rounded p-2 w-full mb-2"
                              value={selectedField.validation?.type || ""}
                              onChange={(e) =>
                                updateField(selectedField.id, "validation", {
                                  ...selectedField.validation,
                                  type: e.target.value,
                                })
                              }
                            >
                              <option value="">-- Select Validation --</option>
                              <option value="min">Min</option>
                              <option value="max">Max</option>
                              <option value="greater than">Greater Than</option>
                              <option value="less than">Less Than</option>
                              <option value="equals to">Equals To</option>
                              <option value="includes">Includes</option>
                              <option value="match">Matches (Regex)</option>
                            </select>

                            {selectedField.validation?.type && (
                              <>
                                <label className="block text-sm text-gray-600 mb-1">
                                  Value
                                </label>
                                <input
                                  type="text"
                                  className="border rounded p-2 w-full"
                                  placeholder="Enter rule value"
                                  value={selectedField.validation?.value || ""}
                                  onChange={(e) =>
                                    updateField(
                                      selectedField.id,
                                      "validation",
                                      {
                                        ...selectedField.validation,
                                        value: e.target.value,
                                      }
                                    )
                                  }
                                />
                              </>
                            )}
                          </>
                        )}
                      </>
                    )} */}
                    <h4 className="font-semibold text-gray-700 mb-2">
                      Validation
                    </h4>

                    {selectedField.type !== "checkbox" && (
                      <>
                        {/* Validation Mode */}
                        <label className="block text-sm text-gray-600 mb-1">
                          Validation Mode
                        </label>
                        <select
                          className="border rounded p-2 w-full mb-3"
                          value={selectedField.validation?.logic || "single"}
                          onChange={(e) => {
                            const logic = e.target.value;
                            if (logic === "single") {
                              updateField(selectedField.id, "validation", {
                                type: "",
                                value: "",
                                logic: undefined,
                              });
                            } else {
                              updateField(selectedField.id, "validation", {
                                logic,
                                rules: [
                                  { type: "", value: "" },
                                  { type: "", value: "" },
                                ],
                              });
                            }
                          }}
                        >
                          <option value="single">Single Rule</option>
                          <option value="AND">
                            AND (Both conditions true)
                          </option>
                          <option value="OR">OR (Any condition true)</option>
                        </select>

                        {/* SINGLE RULE */}
                        {!selectedField.validation?.logic && (
                          <>
                            <label className="block text-sm text-gray-600 mb-1">
                              Rule Type
                            </label>
                            <select
                              className="border rounded p-2 w-full mb-2"
                              value={selectedField.validation?.type || ""}
                              onChange={(e) =>
                                updateField(selectedField.id, "validation", {
                                  ...selectedField.validation,
                                  type: e.target.value,
                                })
                              }
                            >
                              <option value="">-- Select Validation --</option>
                              <option value="min">Min</option>
                              <option value="max">Max</option>
                              <option value="greater than">Greater Than</option>
                              <option value="less than">Less Than</option>
                              <option value="equals to">Equals To</option>
                              <option value="includes">Includes</option>
                              <option value="match">Matches (Regex)</option>
                            </select>

                            {selectedField.validation?.type && (
                              <>
                                <label className="block text-sm text-gray-600 mb-1">
                                  Value
                                </label>
                                <input
                                  type="text"
                                  className="border rounded p-2 w-full"
                                  placeholder="Enter rule value"
                                  value={selectedField.validation?.value || ""}
                                  onChange={(e) =>
                                    updateField(
                                      selectedField.id,
                                      "validation",
                                      {
                                        ...selectedField.validation,
                                        value: e.target.value,
                                      }
                                    )
                                  }
                                />
                              </>
                            )}
                            <label className="block text-sm text-gray-600 mb-1">
                              Custom Error Message
                            </label>
                            <input
                              type="text"
                              placeholder="Enter custom error message"
                              value={selectedField.validation?.message || ""}
                              onChange={(e) =>
                                updateField(selectedField.id, "validation", {
                                  ...selectedField.validation,
                                  message: e.target.value,
                                })
                              }
                              className="border rounded p-2 w-full"
                            />
                          </>
                        )}

                        {/* AND / OR Mode */}
                        {selectedField.validation?.logic && (
                          <div className="mt-3 border p-3 rounded bg-gray-50">
                            <h5 className="font-medium text-gray-700 mb-2">
                              {selectedField.validation.logic} Conditions
                            </h5>

                            {selectedField.validation.rules?.map(
                              (rule, idx) => (
                                <div
                                  key={idx}
                                  className="flex flex-col sm:flex-row gap-2 mb-3"
                                >
                                  <div className="flex-1">
                                    <label className="text-sm text-gray-600">
                                      Rule {idx + 1}
                                    </label>
                                    <select
                                      className="border rounded p-2 w-full"
                                      value={rule.type}
                                      onChange={(e) => {
                                        const newRules = [
                                          ...selectedField.validation.rules,
                                        ];
                                        newRules[idx].type = e.target.value;
                                        updateField(
                                          selectedField.id,
                                          "validation",
                                          {
                                            ...selectedField.validation,
                                            rules: newRules,
                                          }
                                        );
                                      }}
                                    >
                                      <option value="">
                                        -- Select Validation --
                                      </option>
                                      {[
                                        "min",
                                        "max",
                                        "greater than",
                                        "less than",
                                        "equals to",
                                        "includes",
                                        "match",
                                      ].map((option) => (
                                        <option
                                          key={option}
                                          value={option}
                                          disabled={
                                            // disable if already used in another rule
                                            selectedField.validation.rules.some(
                                              (r, i) =>
                                                r.type === option && i !== idx
                                            )
                                          }
                                        >
                                          {option}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div className="flex-1">
                                    <label className="text-sm text-gray-600">
                                      Value
                                    </label>
                                    <input
                                      type="text"
                                      className="border rounded p-2 w-full"
                                      placeholder="Enter rule value"
                                      value={rule.value}
                                      onChange={(e) => {
                                        const newRules = [
                                          ...selectedField.validation.rules,
                                        ];
                                        newRules[idx].value = e.target.value;
                                        updateField(
                                          selectedField.id,
                                          "validation",
                                          {
                                            ...selectedField.validation,
                                            rules: newRules,
                                          }
                                        );
                                      }}
                                    />
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* For checkbox fields */}
                    {selectedField.type === "checkbox" && (
                      <>
                        <label className="block text-sm text-gray-600 mb-1">
                          Select Checkbox Validation
                        </label>
                        <select
                          value={selectedField.validation?.type || ""}
                          onChange={(e) =>
                            updateField(selectedField.id, "validation", {
                              ...selectedField.validation,
                              type: e.target.value,
                            })
                          }
                          className="border rounded p-2 w-full mb-2"
                        >
                          <option value="">-- Select Validation --</option>
                          <option value="istrue">Must be checked</option>
                          <option value="isfalse">Must be unchecked</option>
                        </select>

                        <label className="block text-sm text-gray-600 mb-1">
                          Custom Error Message
                        </label>
                        <input
                          type="text"
                          placeholder="Enter custom error message"
                          value={selectedField.validation?.message || ""}
                          onChange={(e) =>
                            updateField(selectedField.id, "validation", {
                              ...selectedField.validation,
                              message: e.target.value,
                            })
                          }
                          className="border rounded p-2 w-full"
                        />
                      </>
                    )}
                  </div>

                  {(selectedField.type === "select" ||
                    selectedField.type === "checkbox") && (
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Options
                      </label>

                      {selectedField.options.map((opt, i) => (
                        <div key={i} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const updated = [...selectedField.options];
                              updated[i] = e.target.value;
                              updateField(selectedField.id, "options", updated);
                            }}
                            className="border p-2 rounded w-full"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = selectedField.options.filter(
                                (_, idx) => idx !== i
                              );
                              updateField(selectedField.id, "options", updated);
                            }}
                            className="text-red-500"
                          >
                            ✕
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          updateField(selectedField.id, "options", [
                            ...selectedField.options,
                            "New Option",
                          ])
                        }
                        className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-2 rounded text-sm"
                      >
                        + Add Option
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  Click a field in the preview to edit it.
                </p>
              )}
            </div>
          </div>
        ) : (
           <FormOnly
          fields={fields}
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
          signatureRefs={signatureRefs}
          handleSubmit={handleSubmit}
        />
        )}
      </div>
    </>
  );
};

export default App;
