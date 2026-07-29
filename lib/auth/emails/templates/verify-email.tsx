import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Tailwind,
} from "@react-email/components";

type VerifyEmailProps = {
  name: string;
  url: string;
};

export function VerifyEmailTemplate({ name, url }: VerifyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Verify your email address</Preview>
      <Tailwind>
        <Body className="bg-[#fbfaf8] font-sans text-[#1c1917]">
          <Container className="mx-auto my-10 max-w-[480px] rounded-2xl bg-white px-8 py-10">
            <Heading className="m-0 text-2xl font-semibold tracking-tight">
              Verify your email
            </Heading>
            <Text className="mt-4 text-[15px] leading-6 text-[#57534e]">
              Hi {name || "there"}, confirm your email to finish setting up your
              account.
            </Text>
            <Section className="mt-8">
              <Button
                href={url}
                className="rounded-lg bg-[#1c1917] px-5 py-3 text-[14px] font-medium text-white no-underline"
              >
                Verify email
              </Button>
            </Section>
            <Text className="mt-8 text-[13px] leading-5 text-[#57534e]">
              If you did not create an account, you can ignore this message.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
