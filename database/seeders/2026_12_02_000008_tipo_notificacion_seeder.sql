-- Seeder: tipo_notificacion_seeder (13 registros)
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;
SET NAMES utf8mb4;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT INTO `tipo_notificacion` (`tipoNotificacionId`, `codigo`, `plantillaTitulo`, `plantillaMensaje`, `variables`, `estaActivo`) VALUES (1,'BIENVENIDA','¡Bienvenido/a a Rifas Solidarias, {nombre} (@{alias})!','Hola {nombre} (@{alias}), tu cuenta fue creada correctamente. Ya puedes explorar rifas solidarias y participar.','[\"nombre\", \"alias\"]',1),(2,'NUEVA_SOLICITUD','Nueva solicitud de rifa: {nombreRifa}','El organizador {nombre} (@{alias}) ha enviado una nueva solicitud para la rifa «{nombreRifa}».','[\"nombre\", \"alias\", \"nombreRifa\"]',1),(3,'SOLICITUD_RECIBIDA','Recibimos tu solicitud: {nombreRifa}','Tu solicitud para la rifa «{nombreRifa}» fue recibida y se encuentra en revisión.','[\"nombreRifa\"]',1),(4,'SOLICITUD_ACTUALIZADA','Actualización de tu solicitud: {nombreRifa}','Tu solicitud para la rifa «{nombreRifa}» pasó al estado {estado}.','[\"nombreRifa\", \"estado\"]',1),(5,'SOLICITUD_APROBADA','¡Solicitud aprobada: {nombreRifa}!','Tu solicitud «{nombreRifa}» fue aprobada. La rifa ya fue creada; agrega al menos un premio activo para publicarla en el catálogo.','[\"nombreRifa\"]',1),(6,'SOLICITUD_RECHAZADA','Solicitud rechazada: {nombreRifa}','Tu solicitud para la rifa «{nombreRifa}» fue rechazada. Observación: {observacion}','[\"nombreRifa\", \"observacion\"]',1),(7,'TICKET_RESERVADO','Tickets reservados en {nombreRifa}','Reservaste los números {numeros} en «{nombreRifa}». Tienes {minutos} minutos para registrar tu pago.','[\"nombreRifa\", \"numeros\", \"minutos\"]',1),(8,'RESERVA_VENCIDA','Reserva vencida en {nombreRifa}','Tu reserva de los números {numeros} en «{nombreRifa}» venció por falta de pago y los tickets volvieron a estar disponibles.','[\"nombreRifa\", \"numeros\"]',1),(9,'NUEVO_PAGO','Nuevo pago pendiente en {nombreRifa}','El usuario {nombre} (@{alias}) registró un pago de Bs {monto} para la rifa «{nombreRifa}» pendiente de verificación.','[\"nombre\", \"alias\", \"monto\", \"nombreRifa\"]',1),(10,'PAGO_CONFIRMADO','Pago confirmado en {nombreRifa}','Se confirmó tu pago de Bs {monto} en «{nombreRifa}». Tus tickets {numeros} ya están vendidos y participan del sorteo.','[\"nombreRifa\", \"numeros\", \"monto\"]',1),(11,'PAGO_RECHAZADO','Pago rechazado en {nombreRifa}','Tu pago en «{nombreRifa}» fue rechazado. Motivo: {motivo}. Los tickets volvieron a estar disponibles.','[\"nombreRifa\", \"motivo\"]',1),(12,'SORTEO_REALIZADO','Sorteo realizado: {nombreRifa}','El sorteo de la rifa «{nombreRifa}» ha finalizado. Número ganador principal: #{numeroGanador}.','[\"nombreRifa\", \"numeroGanador\"]',1),(13,'GANADOR','¡Felicidades! Ganaste en {nombreRifa}','Tu ticket #{numeroGanador} resultó ganador del premio «{premio}» en la rifa «{nombreRifa}».','[\"nombreRifa\", \"numeroGanador\", \"premio\"]',1);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
