interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export function generatePassword(options: PasswordOptions): string {
  const { length, uppercase, lowercase, numbers, symbols } = options;

  let charset = "";
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
  const numberChars = "0123456789";
  const symbolChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  if (uppercase) charset += uppercaseChars;
  if (lowercase) charset += lowercaseChars;
  if (numbers) charset += numberChars;
  if (symbols) charset += symbolChars;

  if (charset === "") {
    charset = lowercaseChars + numberChars;
  }

  let password = "";
  const array = new Uint32Array(length);
  
  // Use crypto.getRandomValues for secure random generation
  if (typeof window !== "undefined" && window.crypto) {
    window.crypto.getRandomValues(array);
  } else {
    // Fallback for server-side
    for (let i = 0; i < length; i++) {
      array[i] = Math.floor(Math.random() * charset.length);
    }
  }

  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }

  // Ensure at least one character from each selected category
  const requiredChars: string[] = [];
  if (uppercase) requiredChars.push(uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)]);
  if (lowercase) requiredChars.push(lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)]);
  if (numbers) requiredChars.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
  if (symbols) requiredChars.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]);

  // Replace random positions with required characters
  const passwordArray = password.split("");
  requiredChars.forEach((char, index) => {
    const pos = Math.floor(Math.random() * password.length);
    passwordArray[pos] = char;
  });

  return passwordArray.join("");
}

export function calculatePasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return { score, label: "Débil", color: "bg-red-500" };
  } else if (score <= 4) {
    return { score, label: "Media", color: "bg-yellow-500" };
  } else if (score <= 5) {
    return { score, label: "Buena", color: "bg-blue-500" };
  } else {
    return { score, label: "Fuerte", color: "bg-green-500" };
  }
}

