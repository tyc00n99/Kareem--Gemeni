CREATE POLICY "Signed-in learners can hear voice clips"
ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'voice');