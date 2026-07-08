// Escape user input before embedding it in a RegExp / Mongo $regex
const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;
