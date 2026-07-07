export function formatTipo(tipo) {
  return tipo === '.' ? '' : tipo;
}

export function formatPrice(value) {
  // Si es null, NaN o 0, mostramos vacío
  if (value == null || isNaN(value) || value === 0) {
    return '';  
  }

  // Usamos toLocaleString para formatear el número con comas y aseguramos los dos decimales
  return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatQuantity(value) {
  // Si cantidad es null o 0, mostramos vacío
  if (value == null || isNaN(value) || value === 0) {
    return '';  
  }
  return Number(value); // Devolvemos número sin formato de moneda
}

export function formatTotal(price, quantity) {
  // Si alguno es null o 0, mostramos vacío
  if (price == null || quantity == null || price === 0 || quantity === 0) {
    return '';
  }

  const total = Number(price) * Number(quantity);

  // Usamos toLocaleString para formatear el total con comas y dos decimales
  return total ? `$${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '';
}

export const formatCurrencyInput = (value) => {

  if (value === null || value === undefined) return "";

  let stringValue = String(value);

  // permitir escribir decimal temporal
  if (stringValue.endsWith(".")) {

    const integerPart = stringValue.slice(0, -1);

    const formattedInteger = integerPart.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ","
    );

    return `$${formattedInteger}.`;
  }

  // separar enteros y decimales
  const [integerPart, decimalPart] = stringValue.split(".");

  const formattedInteger = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  return `$${formattedInteger}${
    decimalPart !== undefined ? "." + decimalPart : ""
  }`;
};

export const parseCurrencyInput = (value) => {

  if (typeof value !== "string") {
    value = String(value || "");
  }

  // quitar $
  value = value.replace(/\$/g, "");

  // quitar comas
  value = value.replace(/,/g, "");

  // permitir solo numeros y un punto
  value = value.replace(/[^\d.]/g, "");

  // evitar multiples puntos
  const parts = value.split(".");

  if (parts.length > 2) {
    value = parts[0] + "." + parts.slice(1).join("");
  }

  return value;
};
