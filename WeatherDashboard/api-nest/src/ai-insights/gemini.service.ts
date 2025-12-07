import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class GeminiService {
    private readonly client: GoogleGenAI;
    private readonly modelName = 'gemini-2.5-flash';

    constructor(private readonly configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');
        if (!apiKey) {
            throw new InternalServerErrorException('GEMINI_API_KEY not configured');
        }

        this.client = new GoogleGenAI({
            apiKey,
        });
    }

    async generateText(prompt: string): Promise<string> {
        const response = await this.client.models.generateContent({
            model: this.modelName,
            contents: prompt,
        });

        const text = response.text;
        if (!text) {
            throw new InternalServerErrorException('Empty response from Gemini');
        }
        return text;
    }

    async generateJson<T>(prompt: string, jsonSchema: any): Promise<T> {
        const response = await this.client.models.generateContent({
            model: this.modelName,
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseJsonSchema: jsonSchema,
            } as any,
        });

        const text = response.text;
        if (!text) {
            throw new InternalServerErrorException('Empty JSON response from Gemini');
        }

        try {
            return JSON.parse(text) as T;
        } catch {
            throw new InternalServerErrorException('Failed to parse JSON from Gemini response');
        }
    }
}