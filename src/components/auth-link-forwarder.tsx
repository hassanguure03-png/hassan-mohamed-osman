"use client";

import { useEffect } from "react";

/** Netlify's invite and password emails open the home page. This sends them on to the dashboard. */
export function AuthLinkForwarder() {
  useEffect(() => {
    const { hash } = window.location;
    if (/^#(invite|recovery|confirmation)_token=/.test(hash)) {
      window.location.replace(`/admin${hash}`);
    }
  }, []);
  return null;
}
