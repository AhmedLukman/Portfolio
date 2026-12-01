"use client"

import { RippleButton } from "@/components/ui/Ripple"
import { sendEmail } from "@/lib/actions"
import { faEnvelope } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  Alert,
  CloseButton,
  cn,
  FieldError,
  Form,
  Input,
  Label,
  Spinner,
  TextArea,
  TextField,
} from "@heroui/react"
import { useActionState, useRef, useState, useTransition } from "react"

const inputClassName =
  "box-border rounded-[12px] border-2 border-slate-400 bg-transparent px-3 py-2 text-body placeholder:text-body/70 shadow-[0_8px_16px_rgb(0_0_0/0.3)] focus:border-slate-300!"
const fieldErrorClassName = "text-[#f31260]"

function readDraft(form: HTMLFormElement) {
  const name = form.elements.namedItem("name") as HTMLInputElement
  const email = form.elements.namedItem("recipientEmail") as HTMLInputElement
  const message = form.elements.namedItem("message") as HTMLTextAreaElement
  return {
    name: name.value,
    recipientEmail: email.value,
    message: message.value,
  }
}

const ContactForm = ({
  initialSubmissionId,
}: {
  initialSubmissionId: string
}) => {
  // A native POST restores one action's result in the new document. Use the
  // other action for its next POST so React never re-uploads the previous draft.
  const [firstPost, firstAction] = useActionState(sendEmail, undefined)
  const [retryPost, retryAction] = useActionState(sendEmail, undefined)
  const nativeResult = firstPost ?? retryPost
  const [result, setResult] = useState(nativeResult)
  const submissionId = result?.submissionId ?? initialSubmissionId
  const [draft, setDraft] = useState(
    nativeResult?.draft ?? { name: "", recipientEmail: "", message: "" },
  )
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const syncDraft = () => {
    // A password manager may have filled other fields without an event.
    if (formRef.current) setDraft(readDraft(formRef.current))
  }
  const [dismissedResult, setDismissedResult] = useState<typeof result>()
  const isSuccess = result?.status === "success"
  const showAlert = isSuccess || result?.status === "error"
  const fieldError = (name: keyof typeof draft) =>
    result?.draft?.[name] === draft[name]
      ? result.fieldErrors?.[name]?.[0]
      : undefined
  const nameError = fieldError("name")
  const emailError = fieldError("recipientEmail")
  const messageError = fieldError("message")

  return (
    <>
      <Form
        ref={formRef}
        action={firstPost ? retryAction : firstAction}
        onSubmit={(event) => {
          event.preventDefault()
          const submitted = readDraft(event.currentTarget)
          setDraft(submitted)
          const data = new FormData()
          data.set("submissionId", submissionId)
          for (const [name, value] of Object.entries(submitted))
            data.set(name, value)
          startTransition(async () => {
            try {
              const next = await sendEmail(undefined, data)
              // Multipart encoding normalizes textarea newlines on the server.
              // Compare field errors with the text the visitor actually submitted.
              setResult(
                next.status === "invalid"
                  ? { ...next, draft: submitted }
                  : next,
              )
              if (next.status === "success") {
                setDraft({ name: "", recipientEmail: "", message: "" })
              }
            } catch {
              setResult({ status: "error", draft: submitted, submissionId })
            }
          })
        }}
        className="mx-auto mt-14 flex max-w-lg flex-col gap-6 sm:max-w-xl"
      >
        <input type="hidden" name="submissionId" value={submissionId} />
        <div className="flex w-full flex-col gap-6 sm:flex-row">
          <TextField
            value={draft.name}
            onChange={syncDraft}
            isInvalid={nameError ? true : undefined}
            isRequired
            isReadOnly={isPending}
            name="name"
            className="w-full animate-slide-in-from-left gap-2 opacity-0 animation-delay-500 sm:animation-delay-0"
          >
            <Label className="sr-only">Name</Label>
            <Input
              className={cn("h-14", inputClassName)}
              placeholder="Name *"
            />
            <FieldError className={fieldErrorClassName}>{nameError}</FieldError>
          </TextField>
          <TextField
            value={draft.recipientEmail}
            onChange={syncDraft}
            isInvalid={emailError ? true : undefined}
            isRequired
            isReadOnly={isPending}
            className="w-full animate-slide-in-from-right gap-2 opacity-0 animation-delay-1000 sm:animation-delay-0"
            name="recipientEmail"
            type="email"
          >
            <Label className="sr-only">Email</Label>
            <Input
              className={cn("h-14", inputClassName)}
              placeholder="Email *"
            />
            <FieldError className={fieldErrorClassName}>
              {emailError}
            </FieldError>
          </TextField>
        </div>
        <TextField
          value={draft.message}
          onChange={syncDraft}
          isInvalid={messageError ? true : undefined}
          isRequired
          isReadOnly={isPending}
          className="w-full animate-slide-in-from-bottom gap-2 opacity-0 animation-delay-1500 sm:animation-delay-0"
          name="message"
        >
          <Label className="sr-only">Message</Label>
          <TextArea
            className={cn("h-56", inputClassName, "px-3! py-2!")}
            placeholder="Message *"
          />
          <FieldError className={fieldErrorClassName}>
            {messageError}
          </FieldError>
        </TextField>
        <div className="flex w-full justify-center">
          <RippleButton
            type="submit"
            isPending={isPending}
            size="lg"
            className={cn(
              "h-12! w-[121.36px]! min-w-24! animate-slide-in-from-bottom gap-3! overflow-hidden rounded-[14px]! bg-slate-400 px-6! text-base! leading-6! font-bold! text-black! opacity-0 shadow-[0_8px_16px_rgb(0_0_0/0.3)] transition-[transform,scale,color,background,background-color,border-color,text-decoration-color,fill,stroke,opacity]! duration-[250ms]! animation-delay-2000 hover:opacity-80! sm:animation-delay-1000",
              {
                "w-[176px]! px-7! opacity-80!": isPending,
              },
            )}
          >
            {isPending ? (
              <>
                <Spinner color="current" size="sm" />
                Sending
              </>
            ) : (
              "Send"
            )}
            <FontAwesomeIcon icon={faEnvelope} className="h-4! w-5!" />
          </RippleButton>
        </div>
      </Form>
      {showAlert && !isPending && dismissedResult !== result && (
        <Alert
          status={isSuccess ? "success" : "danger"}
          className={cn(
            "mx-auto mt-10 max-w-xl rounded-[14px] border-2 bg-transparent px-4 py-3",
            isSuccess
              ? "border-[#17c964] text-[#17c964]"
              : "border-[#f31260] text-[#f31260]",
          )}
        >
          <Alert.Content>
            <Alert.Title className="text-current">
              {isSuccess ? "Success" : "Error"}
            </Alert.Title>
            <Alert.Description className="text-current">
              {isSuccess
                ? "Email successfully sent!"
                : "Error sending email, please try again."}
            </Alert.Description>
          </Alert.Content>
          <CloseButton
            aria-label="Close contact form alert"
            className="rounded-lg bg-transparent transition-colors hover:bg-current/10"
            onPress={() => {
              syncDraft()
              setDismissedResult(result)
            }}
          />
        </Alert>
      )}
    </>
  )
}

export default ContactForm
