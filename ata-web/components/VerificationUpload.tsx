"use client";

import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadVerification } from "@/lib/api";

interface VerificationUploadProps {
  skillId: string;
}

export function VerificationUpload({ skillId }: VerificationUploadProps) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadVerification(skillId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      setUploading(false);
    },
    onError: () => {
      setUploading(false);
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    uploadMutation.mutate(file);
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="text-xs px-2 py-1 bg-terracotta/10 text-terracotta rounded-full hover:bg-terracotta/20 transition-all duration-500"
      >
        {uploading ? "Uploading..." : "Verify"}
      </button>
    </>
  );
}
