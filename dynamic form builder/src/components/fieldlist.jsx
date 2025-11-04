import React from "react";

export const FieldList = ({ addField, clearAll, exportForm, fields }) => {
    return(

            <div className="bg-white rounded-xl shadow-md p-4">
              <h2 className="text-lg font-semibold mb-4 text-gray-700">
                Add a field
              </h2>
              {[
                "text",
                "select",
                "checkbox",
                "email",
                "number",
                "signature",
                "file",
                "radio"
              ].map((type) => (
                <button
                  key={type}
                  onClick={() => addField(type)}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg mb-3 transition"
                >
                  Add {type}
                </button>
              ))}
              <button
                onClick={clearAll}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg mt-4 transition"
              >
                Clear All
              </button>
              <button
                onClick={() => exportForm(fields)}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-4 rounded-lg mt-4 transition"
              >
                Export JSON
              </button>
            </div>
);
};
