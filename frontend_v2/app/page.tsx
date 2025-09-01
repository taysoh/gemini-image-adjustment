"use client"

import { Header } from "@/components/header"
import { ImageAdjustmentForm } from "@/components/image-adjustment-form"
import { Card, CardContent } from "@/components/ui/card"
import { Zap, Shield, Infinity } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-balance">Transform Your Images with AI</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Upload any image and describe how you'd like it adjusted. Our AI will process your request and deliver
            professional results in seconds.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="pt-6 text-center">
              <Zap className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Lightning Fast</h3>
              <p className="text-sm text-muted-foreground">Get your adjusted images in seconds, not minutes</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Secure & Private</h3>
              <p className="text-sm text-muted-foreground">Your images are processed securely and never stored</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Infinity className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Unlimited for Users</h3>
              <p className="text-sm text-muted-foreground">Create an account for unlimited image adjustments</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Form */}
        <ImageAdjustmentForm />
      </main>
    </div>
  )
}
