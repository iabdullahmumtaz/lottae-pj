import { toast } from "sonner";
import { useAppStore } from "@/store/app-store";

function allowed() {
  return useAppStore.getState().settings?.notifications !== false;
}

export const notify = {
  success: (message: string) => {
    if (allowed()) toast.success(message);
  },
  error: (message: string) => {
    toast.error(message);
  },
  info: (message: string) => {
    if (allowed()) toast.info(message);
  },
  promise: toast.promise,
};
