"use client";

import React from "react";
import MDEditor from "@uiw/react-md-editor";
import { useTheme } from "next-themes";

const CoverLetterPreview = ({ content }) => {
  const { resolvedTheme } = useTheme();

  return (
    <div data-color-mode={resolvedTheme === "light" ? "light" : "dark"} className="py-4">
      <MDEditor value={content} preview="preview" height={700} />
    </div>
  );
};

export default CoverLetterPreview;