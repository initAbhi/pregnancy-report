"use client";

import { useEffect } from "react";
import { STORE } from "@/lib/config";
import {
  trackContact,
  trackLead,
  trackViewContent,
} from "@/lib/meta-pixel";

export function MetaViewContent() {
  useEffect(() => {
    trackViewContent(STORE.pricePaise);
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
