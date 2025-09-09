export const formatDate = (date: Date) => {
  // Format date as MM/DD/YYYY
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

export const getExtension = (filename: string) => {
  return filename.substring(filename.lastIndexOf("."));
};

export const generateRandomDigits = (length: number): string => {
  const digits = "0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return result;
};
