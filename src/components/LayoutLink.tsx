"use client";

import Link from "next/link";

/**
 * next/link for the root layout and the not-found page, and only those two.
 *
 * Next.js ties a client component used straight from a server file to one
 * page's scripts, and for next/link in the root layout it picks the home
 * page's. Every page on the site then downloaded the whole home page, problem
 * generators included. A component of the layout's own is tied to the
 * layout's scripts, which every page has anyway.
 */
export default Link;
