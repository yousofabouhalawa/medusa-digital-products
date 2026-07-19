import { IFileModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export const retrieveFileUrlStep = createStep(
  "retrieve-file-url",
  async (input: { file_id: string }, { container }) => {
    const fileService: IFileModuleService = container.resolve(Modules.FILE)
    const file = await fileService.retrieveFile(input.file_id)
    return new StepResponse({ url: file.url })
  }
)
