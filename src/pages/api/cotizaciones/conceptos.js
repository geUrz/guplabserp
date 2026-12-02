import connection from "@/libs/db";

export default async function handler(req, res) {
    
if (req.method === 'POST') {
    const { cotizacion_id, tipo, concepto, precio, cantidad, total } = req.body

    try {
        const esVacio = tipo === '.'

        const precioFinal = esVacio ? 0 : precio
        const cantidadFinal = esVacio ? 0 : cantidad
        const totalFinal = esVacio ? 0 : (total ?? Number(precio) * Number(cantidad))

        const [result] = await connection.query(
            `INSERT INTO conceptoscot
            (cotizacion_id, tipo, concepto, precio, cantidad, total)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cotizacion_id,
                tipo,
                concepto || '',
                precioFinal,
                cantidadFinal,
                totalFinal
            ]
        )

        res.status(201).json({ id: result.insertId })
    } catch (error) {
        console.error('Error al insertar concepto:', error)
        res.status(500).json({ error: error.message })
    }

    } else if (req.method === 'GET') {
        const { cotizacion_id } = req.query

        try {
            let query = 'SELECT * FROM conceptoscot'
            let params = []

            if (cotizacion_id) {
                query += ' WHERE cotizacion_id = ?'
                params.push(cotizacion_id);
            }

            const [rows] = await connection.query(query, params)
            res.status(200).json(rows)
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    } else if (req.method === 'DELETE') {
        const { concepto_id } = req.query

        try {
            const [result] = await connection.query('DELETE FROM conceptoscot WHERE id = ?', [concepto_id])
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Concepto no encontrado' })
            }
            res.status(200).json({ message: 'Concepto eliminado exitosamente' })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    
} else if (req.method === 'PUT') {
    const { id } = req.query
    const { tipo, concepto, precio, cantidad, total } = req.body

    try {
        const esVacio = tipo === '.'

        const precioFinal = esVacio ? 0 : Number(precio)
        const cantidadFinal = esVacio ? 0 : Number(cantidad)
        const totalFinal = esVacio
            ? 0
            : (total !== undefined && total !== null
                ? Number(total)
                : precioFinal * cantidadFinal)

        const conceptoFinal = concepto ?? ''

        const [result] = await connection.query(
            `UPDATE conceptoscot
             SET tipo = ?, concepto = ?, precio = ?, cantidad = ?, total = ?
             WHERE id = ?`,
            [
                tipo,
                conceptoFinal,
                precioFinal,
                cantidadFinal,
                totalFinal,
                id
            ]
        )

        if (result.affectedRows === 0) {
            const [rows] = await connection.query(
                'SELECT id FROM conceptoscot WHERE id = ?',
                [id]
            )

            if (rows.length === 0) {
                return res.status(404).json({
                    error: 'Concepto no encontrado'
                })
            }
        }

        res.status(200).json({
            message: 'Concepto actualizado exitosamente'
        })

    } catch (error) {
        console.error('Error al actualizar concepto:', error)

        res.status(500).json({
            error: error.message
        })
    }

    } else {
        res.setHeader('Allow', ['GET', 'POST', 'DELETE', 'PUT'])
        res.status(405).end(`Method ${req.method} Not Allowed`)
    }
}
