-- Seeder: permiso_seeder (18 registros)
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

INSERT INTO `permiso` (`permisoId`, `nombre`, `recurso`, `accion`, `estaActivo`) VALUES (1,'Listar y ver usuarios','usuarios','leer',1),(2,'Activar o desactivar cuentas','usuarios','administrar',1),(3,'CRUD de roles y asignarlos','roles','administrar',1),(4,'CRUD de permisos y asignarlos','permisos','administrar',1),(5,'Gestionar causas solidarias','causas','crud',1),(6,'Enviar solicitud de rifa','solicitudes','crear',1),(7,'Revisar, cambiar estado, aprobar','solicitudes','revisar',1),(8,'Ver mis rifas y detalle interno','rifas','leer',1),(9,'Extender, finalizar, anular tickets','rifas','administrar',1),(10,'Crear, editar, desactivar premios','premios','crud',1),(11,'Reservar y liberar tickets','tickets','comprar',1),(12,'Registrar pagos propios','pagos','registrar',1),(13,'Confirmar o rechazar pagos','pagos','verificar',1),(14,'Realizar sorteo','sorteos','realizar',1),(15,'Registrar entrega de premios','ganadores','publicar',1),(16,'Reportes y auditoría','reportes','leer',1),(17,'Ver y gestionar las propias','notificaciones','leer',1),(18,'Editar plantillas de notificación','plantillas','administrar',1);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
