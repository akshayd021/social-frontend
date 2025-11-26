import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import api from '../../../utils/api'
import { Formik, Form, Field } from 'formik'

export default function EditPost(){
  const router = useRouter(); const { id } = router.query
  const [initial, setInitial] = useState(null)
  useEffect(()=>{ if(!id) return; (async()=>{ const res = await api.get('/api/posts/'+id); setInitial({ text: res.data.post.text }) })() },[id])
  if(!initial) return <div>Loading...</div>
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Edit Post</h2>
      <Formik initialValues={initial} onSubmit={async (values,{setSubmitting})=>{ try{ await api.put('/api/posts/'+id, values); router.push('/post/'+id) } catch(e){ alert('Update failed') } setSubmitting(false) }}>
        {({isSubmitting})=> (<Form className="space-y-3"><Field as="textarea" name="text" className="w-full p-2 border rounded h-28" /> <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-brand text-white rounded">Save</button></Form>)}
      </Formik>
    </div>
  )
}
