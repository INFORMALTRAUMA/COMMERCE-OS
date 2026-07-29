import * as React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Tailwind,
} from "@react-email/components";

type WelcomeEmailProps = {
  name: string;
};

export function WelcomeEmailTemplate({ name }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome — you are in</Preview>
      <Tailwind>
        <Body className="bg-[#fbfaf8] font-sans text-[#1c1917]">
          <Container className="mx-auto my-10 max-w-[480px] rounded-2xl bg-white px-8 py-10">
            <Heading className="m-0 text-2xl font-semibold tracking-tight">
              Welcome{name ? `, ${name.split(" ")[0]}` : ""}
            </Heading>
            <Text className="mt-4 text-[15px] leading-6 text-[#57534e]">
              Your account is ready. Browse the store, save addresses, and track
              orders from your account whenever you need them.
            </Text>
            <Text className="mt-6 text-[13px] leading-5 text-[#57534e]">
              Glad to have you.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
