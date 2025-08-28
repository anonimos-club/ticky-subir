"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ShoppingBag, Search } from "lucide-react"
import { captureUTMParameters } from "@/lib/utm-utils"

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const quantity = Number.parseInt(searchParams.get("quantity") || "1")
  const basePrice = 19.9
  const totalPrice = basePrice * quantity

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    document: "",
    cep: "",
    address: "",
    number: "",
    apartment: "",
    neighborhood: "",
    city: "",
    saveInfo: false,
  })

  const [isProcessing, setIsProcessing] = useState(false)
  const [utmParameters, setUtmParameters] = useState({})

  useEffect(() => {
    const params = captureUTMParameters()
    setUtmParameters(params)
    console.log("[v0] UTM parameters captured on checkout:", params)
  }, [])

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePayment = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName) {
      alert("Por favor, preencha os campos obrigatórios")
      return
    }

    setIsProcessing(true)

    try {
      const externalId = `ticky-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

      const response = await fetch("/api/create-transaction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quantity,
          totalAmount: totalPrice,
          customerData: formData,
          externalId,
          utmParameters,
        }),
      })

      const result = await response.json()

      if (result.success && result.transaction) {
        const params = new URLSearchParams({
          transactionId: result.transaction.id,
          externalId: externalId,
          quantity: quantity.toString(),
          total: totalPrice.toFixed(2),
          pixPayload: result.transaction.pix?.payload || "",
        })

        router.push(`/pix-payment?${params.toString()}`)
      } else {
        throw new Error(result.error || "Erro ao criar transação")
      }
    } catch (error) {
      console.error("Payment error:", error)
      alert("Erro ao processar pagamento. Tente novamente.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-black">
            Ticky
          </Link>
          <ShoppingBag className="w-6 h-6 text-gray-600" />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Column - Form */}
          <div className="space-y-8">
            {/* Contact */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Contato</h2>
              <div className="space-y-4">
                <Input
                  type="email"
                  placeholder="E-mail *"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full"
                  required
                />
                <Input
                  type="tel"
                  placeholder="Telefone (opcional)"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="w-full"
                />
                <Input
                  type="text"
                  placeholder="CPF (opcional)"
                  value={formData.document}
                  onChange={(e) => handleInputChange("document", e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Delivery */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Entrega</h2>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-600">País/Região</Label>
                  <Select defaultValue="brasil">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="brasil">Brasil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      placeholder="Nome *"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Input
                      placeholder="Sobrenome *"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="relative">
                  <Input
                    placeholder="CEP"
                    value={formData.cep}
                    onChange={(e) => handleInputChange("cep", e.target.value)}
                  />
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      placeholder="Endereço"
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                    />
                  </div>
                  <div>
                    <Input
                      placeholder="Número"
                      value={formData.number}
                      onChange={(e) => handleInputChange("number", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      placeholder="Apartamento, bloco etc. (opcional)"
                      value={formData.apartment}
                      onChange={(e) => handleInputChange("apartment", e.target.value)}
                    />
                  </div>
                  <div>
                    <Input
                      placeholder="Bairro"
                      value={formData.neighborhood}
                      onChange={(e) => handleInputChange("neighborhood", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      placeholder="Cidade"
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="save-info"
                    checked={formData.saveInfo}
                    onCheckedChange={(checked) => handleInputChange("saveInfo", checked as boolean)}
                  />
                  <Label htmlFor="save-info" className="text-sm">
                    Salvar minhas informações para a próxima vez
                  </Label>
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Forma de frete</h2>
              <div className="bg-green-100 p-4 rounded-lg text-sm text-green-800 font-medium">
                🚚 Frete grátis para todo o Brasil!
              </div>
            </div>

            {/* Payment */}
            <div>
              <h2 className="text-xl font-semibold mb-2">Pagamento</h2>
              <p className="text-sm text-gray-600 mb-4">Todas as transações são seguras e criptografadas.</p>

              <div className="border border-blue-500 rounded-lg p-4 bg-blue-50">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="font-medium">PIX</span>
                  <div className="ml-auto">
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Appmax Pix</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 mt-4">
                <Checkbox id="billing-address" defaultChecked />
                <Label htmlFor="billing-address" className="text-sm">
                  Usar o endereço de entrega como endereço de faturamento
                </Label>
              </div>
            </div>

            <Button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 text-lg font-medium rounded-lg"
            >
              {isProcessing ? "Processando..." : "Pagar agora"}
            </Button>

            <div className="text-center">
              <Link href="#" className="text-sm text-gray-600 hover:underline">
                Política de privacidade
              </Link>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:border-l lg:pl-8">
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-start space-x-4 mb-6">
                <div className="relative">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/TCK-ALG-004.MAIN%20%281%29-MITMuj2vGfdMHA8JgmtF7zudSEk5pX.webp"
                    alt="Pirulito Ticky"
                    width={80}
                    height={80}
                    className="rounded-lg"
                  />
                  <div className="absolute -top-2 -right-2 bg-gray-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                    {quantity}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-sm">
                    Pirulito Zero Açúcar - Sabor Algodão Doce - Pack 4 Pouches (16 Unidades)
                  </h3>
                </div>
                <div className="text-right">
                  <span className="font-medium">R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frete</span>
                  <span className="text-green-600 font-medium">Grátis</span>
                </div>
                <div className="flex justify-between text-lg font-semibold border-t pt-3">
                  <span>Total</span>
                  <div className="text-right">
                    <span className="text-sm text-gray-500">BRL</span>
                    <span className="ml-2">R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
