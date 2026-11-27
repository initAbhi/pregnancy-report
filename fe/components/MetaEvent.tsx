"use client";

import { useEffect } from "react";
import {
  trackContact,
  trackLead,
  trackViewContent,
} from "@/lib/meta-pixel";

export function MetaViewContent() {
  useEffect(() => {
    trackViewContent();
  }, []);
  return null;
}

export function MetaLead() {
  useEffect(() => {
    trackLead();
    trackContact();
  }, []);
  return null;
}
