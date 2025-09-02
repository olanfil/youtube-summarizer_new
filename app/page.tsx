"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Play, FileText, AlertCircle, Sparkles } from "lucide-react"

export default function HomePage() {
  const [url, setUrl] = useState("")
  const [summary, setSummary] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSummary("")

    // Симуляция загрузки для демонстрации дизайна
    setTimeout(() => {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        setSummary(`Это краткое содержание видео по ссылке: ${url}

Основные моменты:
• Видео рассказывает о важных концепциях
• Автор делится практическими советами
• Представлены примеры и кейсы
• Даны рекомендации для дальнейшего изучения

Заключение: Видео содержит полезную информацию для целевой аудитории и может быть рекомендовано к просмотру.`)
      } else {
        setError("Пожалуйста, введите корректную ссылку на YouTube видео")
      }
      setIsLoading(false)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Play className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-balance bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              YouTube Summarizer
            </h1>
          </div>
          <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
            Получите краткое содержание любого YouTube видео за несколько секунд
          </p>
        </div>

        {/* Main Input Form */}
        <Card className="mb-8 shadow-lg border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Sparkles className="h-5 w-5 text-secondary" />
              Введите ссылку на видео
            </CardTitle>
            <CardDescription>Поддерживаются ссылки youtube.com и youtu.be</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="h-12 text-lg pl-4 pr-4 bg-background/80 border-2 focus:border-primary transition-colors"
                  disabled={isLoading}
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl"
                disabled={isLoading || !url.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Анализируем видео...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-5 w-5" />
                    Создать краткое содержание
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  <Play className="absolute inset-0 m-auto h-6 w-6 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <p className="text-lg font-medium text-primary">Обрабатываем ваше видео</p>
                  <p className="text-sm text-muted-foreground">Получаем транскрипт и создаем краткое содержание...</p>
                </div>
                <div className="w-full max-w-xs bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: "60%" }}></div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Alert className="mb-8 border-destructive/20 bg-destructive/5">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive font-medium">{error}</AlertDescription>
          </Alert>
        )}

        {/* Success State - Summary Display */}
        {summary && (
          <Card className="shadow-xl border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
            <CardHeader className="border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <FileText className="h-6 w-6 text-secondary" />
                </div>
                Краткое содержание
              </CardTitle>
              <CardDescription>Автоматически сгенерированное резюме видео</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="prose prose-lg max-w-none">
                <div className="bg-muted/30 rounded-lg p-6 border border-border/50">
                  <pre className="whitespace-pre-wrap font-sans text-foreground leading-relaxed">{summary}</pre>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => navigator.clipboard.writeText(summary)} className="flex-1">
                  Копировать текст
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setUrl("")
                    setSummary("")
                    setError("")
                  }}
                  className="flex-1"
                >
                  Новое видео
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Features Section */}
        {!summary && !isLoading && (
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <Card className="text-center border-0 bg-card/30 backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Быстро</h3>
                <p className="text-sm text-muted-foreground">Получите краткое содержание за несколько секунд</p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 bg-card/30 backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="font-semibold mb-2">Точно</h3>
                <p className="text-sm text-muted-foreground">ИИ выделяет ключевые моменты и идеи</p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 bg-card/30 backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Play className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Удобно</h3>
                <p className="text-sm text-muted-foreground">Просто вставьте ссылку и получите результат</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
