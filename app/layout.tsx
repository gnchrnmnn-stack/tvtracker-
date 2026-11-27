import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TV Tracker",
  description: "Киноны сан болон үзэх киноны жагсаалт",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider
      localization={{
        dividerText: "Эсвэл",
        formFieldLabel__firstName: "Нэр",
        formFieldLabel__lastName: "Овог",
        formFieldLabel__emailAddress: "Имэйл",
        formFieldLabel__emailAddress_username: "Имэйл эсвэл хэрэглэгчийн нэр",
        formFieldLabel__username: "Хэрэглэгчийн нэр",
        formFieldLabel__password: "Нууц үг",
        formFieldInputPlaceholder__firstName: "жишээ нь: Болд",
        formFieldInputPlaceholder__lastName: "жишээ нь: Бат",
        formFieldInputPlaceholder__emailAddress: "жишээ нь: bold@gmail.com",
        formFieldInputPlaceholder__password: "Нууц үгээ оруулна уу",
        formFieldInputPlaceholder__signUpPassword: "Нууц үг үүсгэнэ үү",
        socialButtonsBlockButton: "{{provider|titleize}}",
        formFieldHintText__optional: "Заавал биш",
        formButtonPrimary: "Үргэлжлүүлэх",
        signUp: { start: { actionText: "Бүртгэлтэй юу?", actionLink: "Нэвтрэх" } },
        signIn: { start: { actionText: "Бүртгэлгүй юу?", actionLink: "Бүртгүүлэх" } },
      }}
    >
      <html
        lang="mn"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
