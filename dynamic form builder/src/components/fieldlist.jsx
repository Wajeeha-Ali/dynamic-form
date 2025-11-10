import React from "react";
import { MapPin } from "lucide-react";

export const FieldList = ({ addField, clearAll, exportForm, fields }) => {
  const fieldTypes = [
        { type: "text", label: "Text" },
        { type: "email", label: "Email" },
        { type: "number", label: "Number" },
        { type: "select", label: "Dropdown" },
        { type: "checkbox", label: "Checkbox" },
        { type: "radio", label: "Radio Button" },
        { type: "file", label: "File Upload" },
        { type: "signature", label: "Signature" },
        {type : "password" , label : "Password"},
        {type : "date" , label : "Date Picker"},
        {type : "time" , label : "Time Picker"},
        {type : "money" , label : "Money"},
      ]
  return (
    <div className="bg-white rounded-xl shadow-md p-4">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">Add a field
        <MapPin className="w-5 h-5 text-blue-500" />
      </h2>
      
      
      {fieldTypes.map(({type , label}) => (
        <button
          key={type}
          onClick={() => addField(type)}
          className="flex items-center justify-center gap-2 w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg mb-3 transition"
        >
          
          <span>Add {label}</span>
          {type === "address" && <MapPin className="w-4 h-4 text-white flex-col " />}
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
