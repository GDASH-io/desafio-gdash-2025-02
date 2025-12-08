// utils/showToast.ts (Corrigido)

import toast from "react-hot-toast";

export function showToast(message: string, isValid: boolean) {
  if (isValid) {
    console.log("showtoast de sucesso chamado:", message);
    toast.success(message, {
      position: "bottom-right",
      duration: 2000,
    });
  } else {
    console.log("showtoast de erro chamado:", message);
    toast.error(message, {
      position: "bottom-right",
      duration: 2500,
    });
  }
}
