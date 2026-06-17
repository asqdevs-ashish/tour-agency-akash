'use client'

import { useState } from 'react'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import { CreditCard, CheckCircle, XCircle, Loader } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

interface PayPalButtonProps {
  amount: number
  currency?: string
  tourName: string
  onSuccess?: () => void
  onError?: (error: string) => void
}

export default function PayPalButtonWrapper({ amount, currency = 'USD', tourName, onSuccess, onError }: PayPalButtonProps) {
  const { t } = useTranslation()

  return (
    <PayPalScriptProvider
      options={{
        clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || 'test',
        currency,
        intent: 'capture',
      }}
    >
      <PayPalButtonContent
        amount={amount}
        currency={currency}
        tourName={tourName}
        onSuccess={onSuccess}
        onError={onError}
        t={t}
      />
    </PayPalScriptProvider>
  )
}

function PayPalButtonContent({
  amount,
  currency,
  tourName,
  onSuccess,
  onError,
  t: translate,
}: PayPalButtonProps & { t: (path: string) => string }) {
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const createOrder = async () => {
    try {
      const res = await fetch('/api/paypal/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency, tourName }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create order')
      return data.orderId
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create order'
      setStatus('error')
      setErrorMsg(message)
      onError?.(message)
      throw err
    }
  }

  const onApprove = async (data: { orderID: string }) => {
    setStatus('processing')
    try {
      const res = await fetch('/api/paypal/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.orderID }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Failed to capture payment')
      setStatus('success')
      onSuccess?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to capture payment'
      setStatus('error')
      setErrorMsg(message)
      onError?.(message)
    }
  }

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-400">
        <CheckCircle className="w-5 h-5 flex-shrink-0" />
        <div>
          <div className="font-semibold text-sm">{translate('paypal.success')}</div>
          <div className="text-xs">${amount} {currency}</div>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400">
          <XCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <div className="font-semibold text-sm">{translate('paypal.error')}</div>
            <div className="text-xs">{errorMsg || 'Transaction failed'}</div>
          </div>
        </div>
        <button
          onClick={() => setStatus('idle')}
          className="w-full py-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {status === 'processing' && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-blue-700 dark:text-blue-400">
          <Loader className="w-5 h-5 animate-spin flex-shrink-0" />
          <span className="text-sm font-medium">{translate('paypal.processing')}</span>
        </div>
      )}
      <PayPalButtons
        style={{
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          label: 'pay',
        }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={(err) => {
          const message = typeof err === 'object' && err !== null && 'message' in err ? String((err as any).message) : 'Payment failed'
          setStatus('error')
          setErrorMsg(message)
          onError?.(message)
        }}
        disabled={status === 'processing'}
      />
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <CreditCard className="w-3 h-3" />
        <span>Secure payment via PayPal</span>
      </div>
    </div>
  )
}
