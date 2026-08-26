"use client"

import * as React from "react"

import {
  Dialog as DialogPrimitive,
} from "@base-ui/react/dialog"

import {
  XIcon,
} from "lucide-react"

import {
  cn,
} from "@/shared/lib/utils"


function Dialog({
  ...props
}: DialogPrimitive.Root.Props) {
  return (
    <DialogPrimitive.Root
      data-slot="dialog"
      {...props}
    />
  )
}


function DialogTrigger({
  ...props
}: DialogPrimitive.Trigger.Props) {
  return (
    <DialogPrimitive.Trigger
      data-slot="dialog-trigger"
      {...props}
    />
  )
}


function DialogPortal({
  ...props
}: DialogPrimitive.Portal.Props) {
  return (
    <DialogPrimitive.Portal
      data-slot="dialog-portal"
      {...props}
    />
  )
}


function DialogClose({
  ...props
}: DialogPrimitive.Close.Props) {
  return (
    <DialogPrimitive.Close
      data-slot="dialog-close"
      {...props}
    />
  )
}


function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        `
        fixed
        inset-0
        z-[200]

        bg-black/60

        transition-opacity
        duration-200

        data-starting-style:opacity-0
        data-ending-style:opacity-0
        `,
        className,
      )}
      {...props}
    />
  )
}


function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />

      <div
        className="
          pointer-events-none

          fixed
          inset-0
          z-[201]

          grid
          place-items-center

          overflow-y-auto

          p-2
          sm:p-4
        "
      >
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          className={cn(
            `
            pointer-events-auto

            !static
            !left-auto
            !top-auto
            !translate-x-0
            !translate-y-0

            w-full
            max-w-lg

            max-h-[calc(100dvh-1rem)]
            overflow-y-auto
            overscroll-contain

            rounded-2xl
            border
            bg-background
            p-4

            opacity-100
            shadow-2xl

            outline-none

            data-starting-style:opacity-0
            data-starting-style:scale-95

            data-ending-style:opacity-0
            data-ending-style:scale-95

            transition-[opacity,scale]
            duration-150

            sm:max-h-[calc(100dvh-2rem)]
            sm:p-6
            `,
            className,
          )}
          {...props}
        >
          {children}

          {showCloseButton && (
            <DialogPrimitive.Close
              className="
                absolute
                left-3
                top-3

                flex
                size-9
                items-center
                justify-center

                rounded-full

                text-muted-foreground

                transition-colors

                hover:bg-muted
                hover:text-foreground

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-ring
              "
            >
              <XIcon
                className="size-4"
              />

              <span
                className="sr-only"
              >
                بستن
              </span>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </div>
    </DialogPortal>
  )
}


function DialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        `
        flex
        flex-col
        gap-2

        pe-8
        text-right
        `,
        className,
      )}
      {...props}
    />
  )
}


function DialogFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        `
        flex
        w-full
        flex-col
        gap-2

        pt-2

        sm:flex-row
        sm:justify-end

        [&>button]:w-full
        sm:[&>button]:w-auto
        `,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}


function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        `
        text-lg
        font-bold
        leading-7

        sm:text-xl
        `,
        className,
      )}
      {...props}
    />
  )
}


function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        `
        text-sm
        leading-6
        text-muted-foreground
        `,
        className,
      )}
      {...props}
    />
  )
}


export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
