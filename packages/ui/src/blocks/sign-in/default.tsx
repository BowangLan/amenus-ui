import { Lock, Mail } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"

export default function SignIn() {
  return (
    <Card variant="centered" className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to continue to your workspace.</CardDescription>
      </CardHeader>
      <CardContent className="w-full">
        <form onSubmit={(event) => event.preventDefault()}>
          <FieldGroup>
            <div className="grid gap-(--ui-space-inline)">
              <Button variant="outline" type="button">
                <Lock />
                Continue with SSO
              </Button>
              <Button variant="outline" type="button">
                <Mail />
                Email me a sign-in link
              </Button>
            </div>
            <FieldSeparator>or</FieldSeparator>
            <Field>
              <FieldLabel htmlFor="sign-in-email">Email</FieldLabel>
              <Input
                id="sign-in-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="sign-in-password">Password</FieldLabel>
              <Input id="sign-in-password" type="password" autoComplete="current-password" />
              <FieldDescription>
                <a href="/forgot-password">Forgot your password?</a>
              </FieldDescription>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="sign-in-remember" defaultChecked />
              <FieldLabel htmlFor="sign-in-remember">Keep me signed in</FieldLabel>
            </Field>
            <Button type="submit">Sign in</Button>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-center">
        <CardDescription>
          New here? <a href="/sign-up">Create an account</a>
        </CardDescription>
      </CardFooter>
    </Card>
  )
}
