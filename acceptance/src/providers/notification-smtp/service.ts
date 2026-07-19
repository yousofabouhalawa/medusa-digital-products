import type { Logger, NotificationTypes } from "@medusajs/framework/types"
import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"
import nodemailer, { type Transporter } from "nodemailer"

type Dependencies = { logger: Logger }
type Options = { host?: string; port?: number; from?: string }

export class SmtpNotificationService extends AbstractNotificationProviderService {
  static identifier = "smtp"
  protected logger_: Logger
  protected from_: string
  protected transporter_: Transporter

  static validateOptions(options: Options) {
    if (!options.host || !options.port || !options.from) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "SMTP host, port, and from are required"
      )
    }
  }

  constructor({ logger }: Dependencies, options: Options) {
    super()
    this.logger_ = logger
    this.from_ = options.from!
    this.transporter_ = nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: false,
    })
  }

  async send(
    notification: NotificationTypes.ProviderSendNotificationDTO
  ): Promise<NotificationTypes.ProviderSendNotificationResultsDTO> {
    if (!notification.content) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The acceptance SMTP provider requires direct content"
      )
    }
    const result = await this.transporter_.sendMail({
      from: notification.from?.trim() || this.from_,
      to: notification.to,
      subject: notification.content.subject || "Digital delivery",
      text: notification.content.text,
      html: notification.content.html,
    })
    this.logger_.info(`Acceptance email sent to ${notification.to}`)
    return { id: result.messageId }
  }
}
