"""
Vista para el Dashboard de métricas del ADMIN.
Endpoint: GET /api/dashboard/metricas/
"""
from django.utils import timezone
from django.db.models import Count, Avg, F, ExpressionWrapper, DurationField
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Ticket
from apps.usuarios.models import Usuario


class DashboardMetricasView(APIView):
    """
    Vista de métricas para el panel de administración.
    Solo accesible para usuarios con rol ADMIN.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.rol != 'ADMIN':
            return Response({'error': 'Acceso restringido a administradores'}, status=403)

        hoy = timezone.now().date()

        # ── 1. Tickets abiertos hoy ──────────────────────────────────────────
        tickets_abiertos_hoy = Ticket.objects.filter(
            fecha_creacion__date=hoy,
            estado__in=['ABIERTO', 'EN_PROCESO']
        ).count()

        # ── 2. Tiempo promedio de resolución (horas) ────────────────────────
        tickets_cerrados = Ticket.objects.filter(
            estado='CERRADO',
            fecha_cierre__isnull=False
        ).annotate(
            duracion=ExpressionWrapper(
                F('fecha_cierre') - F('fecha_creacion'),
                output_field=DurationField()
            )
        )

        tiempo_promedio_horas = None
        if tickets_cerrados.exists():
            duraciones = [
                t.duracion.total_seconds() / 3600
                for t in tickets_cerrados
                if t.duracion is not None
            ]
            if duraciones:
                tiempo_promedio_horas = round(sum(duraciones) / len(duraciones), 1)

        # ── 3. Técnico más rápido ────────────────────────────────────────────
        tecnico_mas_rapido = None
        tecnicos = Usuario.objects.filter(rol='TECNICO', activo=True)

        mejor_tiempo = None
        mejor_tecnico = None

        for tecnico in tecnicos:
            tickets_tec = Ticket.objects.filter(
                tecnico_asignado=tecnico,
                estado='CERRADO',
                fecha_cierre__isnull=False
            ).annotate(
                duracion=ExpressionWrapper(
                    F('fecha_cierre') - F('fecha_creacion'),
                    output_field=DurationField()
                )
            )
            if not tickets_tec.exists():
                continue

            horas = [
                t.duracion.total_seconds() / 3600
                for t in tickets_tec
                if t.duracion is not None
            ]
            if not horas:
                continue

            promedio = sum(horas) / len(horas)
            if mejor_tiempo is None or promedio < mejor_tiempo:
                mejor_tiempo = promedio
                mejor_tecnico = tecnico

        if mejor_tecnico:
            tecnico_mas_rapido = {
                'nombre': mejor_tecnico.get_full_name() or mejor_tecnico.username,
                'tiempo_promedio_horas': round(mejor_tiempo, 1),
                'tickets_resueltos': Ticket.objects.filter(
                    tecnico_asignado=mejor_tecnico,
                    estado='CERRADO'
                ).count(),
            }

        # ── 4. Tickets por categoría ─────────────────────────────────────────
        categorias_qs = (
            Ticket.objects
            .values('categoria')
            .annotate(total=Count('id'))
            .order_by('categoria')
        )

        categoria_labels = {
            'HARDWARE': 'Hardware',
            'SOFTWARE': 'Software',
            'RED': 'Red',
        }

        tickets_por_categoria = [
            {
                'categoria': categoria_labels.get(item['categoria'], item['categoria']),
                'total': item['total'],
            }
            for item in categorias_qs
        ]

        # ── 5. Resumen general ───────────────────────────────────────────────
        total_tickets = Ticket.objects.count()
        tickets_abiertos = Ticket.objects.filter(estado='ABIERTO').count()
        tickets_en_proceso = Ticket.objects.filter(estado='EN_PROCESO').count()
        tickets_cerrados_total = Ticket.objects.filter(estado='CERRADO').count()
        total_clientes = Usuario.objects.filter(rol='CLIENTE', activo=True).count()
        total_tecnicos = Usuario.objects.filter(rol='TECNICO', activo=True).count()

        return Response({
            'tickets_abiertos_hoy': tickets_abiertos_hoy,
            'tiempo_promedio_resolucion': tiempo_promedio_horas,
            'tecnico_mas_rapido': tecnico_mas_rapido,
            'tickets_por_categoria': tickets_por_categoria,
            'resumen': {
                'total_tickets': total_tickets,
                'abiertos': tickets_abiertos,
                'en_proceso': tickets_en_proceso,
                'cerrados': tickets_cerrados_total,
                'total_clientes': total_clientes,
                'total_tecnicos': total_tecnicos,
            }
        })
