export interface GenerateParams {
    prompt: string,
    system: string
}

export interface GenerateTextResult {
    text: string,
    model: string
}

export interface AIProvider {
    generateText( params: GenerateParams) : Promise<GenerateTextResult>,
    embed(value: string): Promise<number[]>,
    embedMany(value: string[]) : Promise<number[][]>
}