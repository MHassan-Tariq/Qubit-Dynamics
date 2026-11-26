export const getWhatsAppNumber = () => {
  return localStorage.getItem("store_whatsapp_number") || "923001234567";
};

export const setWhatsAppNumber = (num) => {
  const clean = num.replace(/[^0-9]/g, "");
  localStorage.setItem("store_whatsapp_number", clean);
  return clean;
};

export const generateWhatsAppLink = (product, size = "M", quantity = 1, notes = "") => {
  const rawNumber = getWhatsAppNumber();
  const cleanNumber = rawNumber.replace(/[^0-9]/g, "");

  const productUrl = `${window.location.origin}/product/${product._id || product.id}`;
  const priceFormatted = Number(product.price).toLocaleString("en-PK");

  let text = `Hi Khayal's Collection! I would like to inquire / order this item:\n\n`;
  text += `👗 *Product:* ${product.title}\n`;
  text += `📏 *Size:* ${size}\n`;
  if (quantity > 1) text += `🔢 *Quantity:* ${quantity}\n`;
  text += `💰 *Price:* Rs. ${priceFormatted}\n`;
  if (notes) text += `📝 *Order Notes:* ${notes}\n`;
  if (product.imageUrl) text += `🖼️ *Photo:* ${product.imageUrl}\n`;
  text += `🔗 *Product Link:* ${productUrl}\n\n`;
  text += `Please confirm availability and order details!`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
};
