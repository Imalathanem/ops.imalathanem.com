import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { SESSION_KEY } from '@/lib/session'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FormError } from '@/components/FormError'

export function LoginPage() {
  const queryClient = useQueryClient()
  const [key, setKey] = useState('')
  const login = useMutation({
    mutationFn: () => api.post('/ops/session', { key: key.trim() }),
    onSuccess: () => {
      // Anahtar bellekte kalmasın; oturum artık httpOnly çerezde.
      setKey('')
      queryClient.setQueryData(SESSION_KEY, true)
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    login.mutate()
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-muted p-6"
      >
        <div>
          <h1 className="text-lg font-bold">İmalathanem ops</h1>
          <p className="text-sm text-muted-foreground">
            Platform yönetimi. Operasyon anahtarını girin.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ops-key">Operasyon anahtarı</Label>
          <Input
            id="ops-key"
            type="password"
            autoComplete="off"
            value={key}
            onChange={(event) => setKey(event.target.value)}
          />
        </div>
        <FormError error={login.error} />
        <Button type="submit" className="w-full" disabled={!key.trim() || login.isPending}>
          {login.isPending ? 'Giriş yapılıyor…' : 'Giriş yap'}
        </Button>
      </form>
    </div>
  )
}
